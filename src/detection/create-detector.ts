import { formatAccount } from "../account/format-account";
import { normalizeAccount } from "../account/normalize-account";
import type {
  DetectBestOptions,
  DetectionResult,
  DetectOptions,
  Detector,
  Institution,
} from "../types";
import { type CompiledPattern, compilePattern } from "./_internal/compile-pattern";
import { matchPattern, type PatternMatch } from "./_internal/match-pattern";
import { toConfidence } from "./_internal/to-confidence";
import { weighFormat, weighMatch } from "./_internal/weigh";

const DEFAULT_LIMIT = 5;

/** One account format of one institution. */
interface Format<TInstitution extends Institution> {
  readonly institution: TInstitution;
  readonly pattern: CompiledPattern;
  readonly weight: number;
}

/** A format that fits the number. */
interface Candidate<TInstitution extends Institution> extends Format<TInstitution> {
  readonly match: PatternMatch;
}

/**
 * Returns a detector that knows only the given institutions.
 *
 * Import the institutions you support and bundlers drop the rest of the registry. To add your
 * own or change a built-in one, spread the lists you need; when an id appears twice, the later
 * institution wins. Create the detector once at module scope, because it parses every pattern.
 *
 * @typeParam TInstitution - Inferred from `institutions`; results narrow to their ids.
 * @param institutions - Built-in institutions, or your own from {@link defineInstitution}.
 * @returns A detector with `institutions`, `detect` and `detectBest`.
 * @throws {TypeError} When a pattern is malformed, e.g. a subject code does not fit its
 *   template, or `userBaseMillions` is not a finite number of at least 0.
 * @example Only the banks you support
 * const detector = createDetector([kb, shinhan, toss]);
 * const id = detector.detectBest("110-123-456789")?.institution.id; // "kb" | "shinhan" | "toss"
 * id; // => "shinhan"
 * @example Every built-in institution and your own
 * const detector = createDetector([...institutions, myBank]);
 * @see {@link detect} for the detector over every built-in institution.
 */
export function createDetector<TInstitution extends Institution>(
  institutions: readonly TInstitution[],
): Detector<TInstitution> {
  const known = [...new Map(institutions.map((item) => [item.id, item])).values()];
  const formats = known.flatMap((institution) =>
    institution.patterns.map((pattern): Format<TInstitution> => ({
      institution,
      pattern: compilePattern(pattern),
      weight: weighFormat(institution, pattern.kind),
    })),
  );

  const detect = (
    input: string,
    options: DetectOptions = {},
  ): readonly DetectionResult<TInstitution>[] => {
    const { limit = DEFAULT_LIMIT, partial = false } = options;
    assertLimit(limit);

    const digits = normalizeAccount(input);
    if (digits === "") {
      return [];
    }

    const candidates = bestPerInstitution(findCandidates(digits, formats, partial));
    const totalWeight = candidates.reduce((sum, { weight }) => sum + weight, 0);
    return candidates
      .filter(createFilter(options))
      .slice(0, limit)
      .map((candidate) => toResult(digits, candidate, candidate.weight / (totalWeight || 1)));
  };

  const detectBest = (
    input: string,
    options?: DetectBestOptions,
  ): DetectionResult<TInstitution> | null => detect(input, { ...options, limit: 1 })[0] ?? null;

  return { institutions: known, detect, detectBest };
}

/** Every format the digits fit, likeliest first. */
function findCandidates<TInstitution extends Institution>(
  digits: string,
  formats: readonly Format<TInstitution>[],
  partial: boolean,
): readonly Candidate<TInstitution>[] {
  const hasFittingLength = ({ pattern }: Format<TInstitution>): boolean =>
    partial ? digits.length <= pattern.digitCount : digits.length === pattern.digitCount;

  const candidates = formats.filter(hasFittingLength).flatMap((format) => {
    const match = matchPattern(digits, format.pattern);
    return match === null ? [] : [{ ...format, match, weight: format.weight * weighMatch(match) }];
  });
  // Sorts in place: the array is fresh, and Hermes and older browsers lack `toSorted`.
  // oxlint-disable-next-line unicorn/no-array-sort
  return candidates.sort((a, b) => b.weight - a.weight);
}

/** Keeps the first candidate of each institution. */
function bestPerInstitution<TInstitution extends Institution>(
  candidates: readonly Candidate<TInstitution>[],
): readonly Candidate<TInstitution>[] {
  const seen = new Set<string>();
  return candidates.filter(({ institution }) => {
    const isFirst = !seen.has(institution.id);
    seen.add(institution.id);
    return isFirst;
  });
}

function createFilter({
  categories,
  kinds,
  include,
  exclude,
}: DetectOptions): (candidate: Candidate<Institution>) => boolean {
  return ({ institution, pattern }) =>
    (categories?.includes(institution.category) ?? true) &&
    (kinds?.includes(pattern.kind) ?? true) &&
    (include?.includes(institution.id) ?? true) &&
    !exclude?.includes(institution.id);
}

function toResult<TInstitution extends Institution>(
  digits: string,
  { institution, pattern, match }: Candidate<TInstitution>,
  share: number,
): DetectionResult<TInstitution> {
  return {
    institution,
    kind: pattern.kind,
    ...(match.subject && { subject: match.subject }),
    services: pattern.services,
    formatted: formatAccount(digits, pattern.template),
    matchedDigits: match.matchedDigits,
    share,
    confidence: toConfidence(share, match.matchedDigits),
  };
}

function assertLimit(limit: number): void {
  const isCount = Number.isInteger(limit) && limit >= 0;
  if (!isCount && limit !== Number.POSITIVE_INFINITY) {
    throw new RangeError(
      `korean-account: limit must be a non-negative integer or Infinity (received ${limit})`,
    );
  }
}

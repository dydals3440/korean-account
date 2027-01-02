import type { CONFIDENCE_LEVELS } from "../constants";
import type { Institution, InstitutionCategory, InstitutionIdInput } from "./institution";
import type { AccountKind, CmsServices, SubjectCategory } from "./pattern";

/**
 * How far a candidate can be trusted, from its `share` and `matchedDigits`.
 *
 * - `"high"`: a share of 90% or more and at least two matching digits. At most one candidate
 *   of a number is `"high"`, so it can be preselected for the user to confirm.
 * - `"medium"`: one of several plausible institutions.
 * - `"low"`: a share below 10%, or only the length fits.
 */
export type Confidence = (typeof CONFIDENCE_LEVELS)[number];

/** Ledger subject (계정과목) found in an account number. */
export interface Subject {
  /** The digits as written in the number, e.g. `"110"`. */
  readonly code: string;
  readonly category: SubjectCategory;
  /** Korean product or category name, e.g. `"저축예금"`. */
  readonly label: string;
}

/** What a number says about the account, shared by {@link DetectionResult} and its payload. */
export interface Detection {
  readonly kind: AccountKind;
  /** Omitted when the format has no subject code or the number holds an unlisted one. */
  readonly subject?: Subject | undefined;
  /**
   * The KFTC service columns of the format. They are static rules: they neither prove that the
   * account exists nor that its bank accepts a particular transfer.
   */
  readonly services: CmsServices;
  /** The digits grouped like the institution's account numbers, e.g. `"110-123-456789"`. */
  readonly formatted: string;
  /**
   * How many digits agree with the codes the KFTC table fixes for the format; 0 when the subject
   * code is not in the table.
   */
  readonly matchedDigits: number;
  /**
   * Share of the estimated likelihood among all institutions that fit the number, from 0 to 1.
   * Institutions hidden by the `detect` options are included.
   */
  readonly share: number;
  readonly confidence: Confidence;
}

/**
 * One institution that may have issued the number, as returned by `detect`.
 *
 * @typeParam TInstitution - Institutions of the detector; narrows `institution.id`.
 */
export interface DetectionResult<TInstitution extends Institution = Institution> extends Detection {
  readonly institution: TInstitution;
}

/**
 * JSON form of a {@link DetectionResult}, made by `toDetectionPayload` and checked by the
 * `detectionSchema` of every validation adapter.
 *
 * @typeParam TId - Accepted institution ids.
 */
export interface DetectionPayload<TId extends string = string> extends Detection {
  readonly institutionId: TId;
}

/**
 * Options of `detect`. An omitted filter keeps every result; an empty list keeps none.
 *
 * @typeParam TId - Institution ids that `include` and `exclude` suggest.
 */
export interface DetectOptions<TId extends string = string> {
  /** Keeps institutions of these categories. */
  readonly categories?: readonly InstitutionCategory[] | undefined;
  /** Keeps results whose `kind` is one of these. */
  readonly kinds?: readonly AccountKind[] | undefined;
  /** Keeps these institutions. */
  readonly include?: readonly InstitutionIdInput<TId>[] | undefined;
  /** Drops these institutions; wins over `include`. */
  readonly exclude?: readonly InstitutionIdInput<TId>[] | undefined;
  /** Maximum number of results: a non-negative integer or `Infinity`. @default 5 */
  readonly limit?: number | undefined;
  /**
   * Treats the input as unfinished and also matches longer formats, for suggestions while the
   * user types. Detect again without it once the number is complete.
   *
   * @default false
   */
  readonly partial?: boolean | undefined;
}

/**
 * Options of `detectBest`: those of `detect` without `limit`.
 *
 * @typeParam TId - Institution ids that `include` and `exclude` suggest.
 */
export type DetectBestOptions<TId extends string = string> = Omit<DetectOptions<TId>, "limit">;

/**
 * Detector over a fixed list of institutions, made by `createDetector`.
 *
 * @typeParam TInstitution - Its institutions; narrows result types and suggested ids.
 */
export interface Detector<TInstitution extends Institution = Institution> {
  /** The institutions it knows, each id once. */
  readonly institutions: readonly TInstitution[];
  /**
   * Returns the institutions whose formats fit the number, best first; see the built-in
   * `detect`.
   *
   * @throws {RangeError} When `options.limit` is not a non-negative integer or `Infinity`.
   */
  detect(
    input: string,
    options?: DetectOptions<TInstitution["id"]> | DetectOptions,
  ): readonly DetectionResult<TInstitution>[];
  /** Returns the first result of `detect`, or `null` when nothing fits. */
  detectBest(
    input: string,
    options?: DetectBestOptions<TInstitution["id"]> | DetectBestOptions,
  ): DetectionResult<TInstitution> | null;
}

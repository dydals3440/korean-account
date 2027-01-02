import type { InstitutionId } from "../registry/institution-ids";
import type { RegisteredInstitution } from "../registry/institutions";
import type { DetectionResult, DetectOptions } from "../types";
import { builtinDetector } from "./_internal/builtin-detector";

/**
 * Returns the built-in institutions that may have issued an account number, likeliest first.
 *
 * Every institution with a format of the same length is a candidate. Each digit that agrees
 * with the codes of the KFTC table makes it ten times likelier, and so do ten times as many
 * customers. Hyphens, spaces and full-width digits are accepted.
 *
 * A result is a hint, not proof that the account exists. Preselect the first one only when its
 * `confidence` is `"high"`, and let the user confirm.
 *
 * @param input - Account number as typed or pasted.
 * @param options - Filters, `limit` (default 5) and `partial` for input still being typed.
 * @returns The candidates, or an empty array when no format fits.
 * @throws {RangeError} When `options.limit` is not a non-negative integer or `Infinity`.
 * @example
 * detect("110-123-456789", { limit: 3 }).map((result) => result.institution.nameKo);
 * // => ["신한은행", "우체국", "신협중앙회"]
 *
 * detect("3333", { partial: true })[0]?.institution.nameKo; // => "카카오뱅크"
 * @see {@link detectBest} for the first candidate only.
 * @see {@link createDetector} to bundle only the institutions you support.
 */
export function detect(
  input: string,
  options?: DetectOptions<InstitutionId> | DetectOptions,
): readonly DetectionResult<RegisteredInstitution>[] {
  return builtinDetector.detect(input, options);
}

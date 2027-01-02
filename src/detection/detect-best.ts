import type { InstitutionId } from "../registry/institution-ids";
import type { RegisteredInstitution } from "../registry/institutions";
import type { DetectBestOptions, DetectionResult } from "../types";
import { builtinDetector } from "./_internal/builtin-detector";

/**
 * Returns the first candidate of {@link detect}, or `null` when no format fits.
 *
 * Preselect it only when `confidence` is `"high"`; otherwise let the user choose.
 *
 * @param input - Account number as typed or pasted.
 * @param options - Same as {@link detect}, without `limit`.
 * @returns The best candidate, or `null`.
 * @example
 * const best = detectBest("301-0123-4567-11");
 * best?.institution.nameKo; // => "NH농협은행"
 * best?.confidence; // => "high"
 *
 * detectBest("351-0123-4567-13")?.institution.nameKo; // => "지역농축협"
 * detectBest("no digits"); // => null
 * @see {@link detect} to list the alternatives.
 */
export function detectBest(
  input: string,
  options?: DetectBestOptions<InstitutionId> | DetectBestOptions,
): DetectionResult<RegisteredInstitution> | null {
  return builtinDetector.detectBest(input, options);
}

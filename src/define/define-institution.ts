import type { Institution, InstitutionCategory } from "../types";

/**
 * Returns the institution unchanged, with `id`, `code` and `category` inferred as literal types.
 *
 * Pass the result to `createDetector`, which checks the patterns and narrows its results to
 * your ids.
 *
 * @typeParam TId - Literal institution id.
 * @typeParam TCode - Literal CMS participant code.
 * @typeParam TCategory - Literal institution category.
 * @param institution - Institution data.
 * @returns The same object.
 * @example
 * const myBank = defineInstitution({
 *   id: "my-bank",
 *   code: "999",
 *   nameKo: "커스텀은행",
 *   category: "bank",
 *   aliases: [],
 *   patterns: [
 *     {
 *       template: "SSS-XXX-XXXXXX",
 *       kind: "new",
 *       services: cmsServices("directDebit", "directCredit"),
 *       subjects: [{ category: "ordinary", codes: ["999"] }],
 *     },
 *   ],
 * });
 *
 * createDetector([myBank]).detectBest("999-123-456789")?.institution.id; // => "my-bank"
 * @see {@link createDetector}
 */
export function defineInstitution<
  const TId extends string,
  const TCode extends string,
  const TCategory extends InstitutionCategory,
>(institution: Institution<TId, TCode, TCategory>): Institution<TId, TCode, TCategory> {
  return institution;
}

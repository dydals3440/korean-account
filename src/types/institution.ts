import type { INSTITUTION_CATEGORIES } from "../constants";
import type { AccountPattern } from "./pattern";

/**
 * Kind of financial institution: `"bank"`, `"non-bank"` (cooperatives, savings banks and Korea
 * Post), `"securities"` or `"clearing"` (KFTC itself).
 */
export type InstitutionCategory = (typeof INSTITUTION_CATEGORIES)[number];

/**
 * A financial institution and the account-number formats it issues.
 *
 * Declare your own with `defineInstitution`, which keeps `id`, `code` and `category` as literal
 * types so that detection results narrow to them.
 *
 * @typeParam TId - Literal institution id.
 * @typeParam TCode - Literal representative CMS code.
 * @typeParam TCategory - Literal category.
 */
export interface Institution<
  TId extends string = string,
  TCode extends string = string,
  TCategory extends InstitutionCategory = InstitutionCategory,
> {
  /** Unique kebab-case id, e.g. `"shinhan"`. */
  readonly id: TId;
  /** Representative CMS participant code (대표코드), three digits such as `"088"`. */
  readonly code: TCode;
  /** Further participant codes of the institution, such as those of merged banks. */
  readonly aliasCodes?: readonly string[] | undefined;
  /** Korean display name, e.g. `"신한은행"`. */
  readonly nameKo: string;
  /** English display name. */
  readonly nameEn?: string | undefined;
  readonly category: TCategory;
  /** Short and former names, e.g. `["국민", "KB"]`, for your search UI; detection ignores them. */
  readonly aliases: readonly string[];
  /**
   * Estimated customers in millions. The more there are, the likelier an equally good match
   * belongs to the institution. `undefined` counts as 1.
   */
  readonly userBaseMillions?: number | undefined;
  /** Account-number formats; an institution without any is never detected. */
  readonly patterns: readonly AccountPattern[];
}

/**
 * Institution id parameter that suggests the known `TId` literals but accepts any string.
 *
 * @typeParam TId - Known ids to suggest.
 */
export type InstitutionIdInput<TId extends string = string> = TId | (string & Record<never, never>);

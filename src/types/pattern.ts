import type { ACCOUNT_KINDS, SUBJECT_CATEGORIES } from "../constants";

/**
 * Generation or purpose of an account format; Korean labels are in `accountKindLabels`.
 *
 * - `new`: current format · `old`: legacy format
 * - `virtual`: virtual account (가상계좌)
 * - `lifetime`: lifetime or phone-number account (평생계좌)
 * - `incoming-only`: product that only takes deposits (입금전용), such as instalment savings
 * - `merged-legacy`: format of a bank that has since merged, rarely seen today
 */
export type AccountKind = (typeof ACCOUNT_KINDS)[number];

/**
 * Ledger subject (계정과목) category: the ten columns of the KFTC table plus `installment`,
 * `trust` and `isa`. Korean labels are in `subjectCategoryLabels`.
 */
export type SubjectCategory = (typeof SUBJECT_CATEGORIES)[number];

/**
 * The four CMS service columns of the KFTC table: `true` for ○, `false` for ×. Build one with
 * `cmsServices`.
 */
export interface CmsServices {
  /** 가상계좌 가능여부: the format can be issued as a virtual account. */
  readonly virtualAccount: boolean;
  /** 출금이체: automatic withdrawals can be registered on the account. */
  readonly directDebit: boolean;
  /** 입금이체: bulk credit transfers can be sent to the account. */
  readonly directCredit: boolean;
  /** 부가서비스: additional services such as balance and holder inquiry. */
  readonly additionalServices: boolean;
}

/** Name of one CMS service column, as passed to `cmsServices`. */
export type CmsService = keyof CmsServices;

/**
 * Ledger subject codes of one category, listed at the `S` digits of `AccountPattern.template`.
 *
 * @example
 * const savings: SubjectGroup = { category: "savings", codes: ["110~139"] };
 * const isa: SubjectGroup = { category: "isa", codes: ["24"], label: "중개형 ISA" };
 */
export interface SubjectGroup {
  readonly category: SubjectCategory;
  /**
   * Zero-padded codes, or inclusive `~` ranges as the KFTC table prints them: `"01"`,
   * `"60~69"`. Each has as many digits as the template has `S`s.
   */
  readonly codes: readonly string[];
  /** Product name of these codes; `undefined` uses `subjectCategoryLabels[category]`. */
  readonly label?: string | undefined;
}

/**
 * Digits a format fixes outside its subject code. `oneOf` counts as evidence when it matches,
 * `noneOf` only rules numbers out. Codes and `~` ranges are written as in {@link SubjectGroup}.
 *
 * @example Numbers whose fourth digit is always 9
 * const condition: DigitCondition = { start: 3, oneOf: ["9"] };
 */
export type DigitCondition =
  | {
      /** Zero-based position of the first digit, hyphens not counted. */
      readonly start: number;
      /** The digits at `start` must be one of these. */
      readonly oneOf: readonly string[];
      readonly noneOf?: undefined;
    }
  | {
      /** Zero-based position of the first digit, hyphens not counted. */
      readonly start: number;
      /** The digits at `start` must be none of these. */
      readonly noneOf: readonly string[];
      readonly oneOf?: undefined;
    };

/**
 * One account-number format of an institution, i.e. one row of the KFTC table.
 *
 * When codes of the same format differ in kind or services, list the format once per variant.
 *
 * @example A 14-digit format whose fourth digit is 9 and whose last two digits are the subject
 * const pattern: AccountPattern = {
 *   template: "XXX-XXXXXX-XXXSS",
 *   kind: "new",
 *   services: cmsServices("directDebit", "directCredit"),
 *   conditions: [{ start: 3, oneOf: ["9"] }],
 *   subjects: [
 *     { category: "ordinary", codes: ["05"] },
 *     { category: "savings", codes: ["07"] },
 *   ],
 * };
 */
export interface AccountPattern {
  /**
   * Digit layout: `S` for a digit of the subject code, `X` for any other digit, and `-` between
   * the groups that `DetectionResult.formatted` shows.
   */
  readonly template: string;
  readonly kind: AccountKind;
  readonly services: CmsServices;
  /** Fixed digits outside the subject code. Every condition must hold. */
  readonly conditions?: readonly DigitCondition[] | undefined;
  /**
   * Codes the `S` digits may hold; required exactly when the template has `S`s. A number with
   * another code still fits by length, as a hundredth as likely.
   */
  readonly subjects?: readonly SubjectGroup[] | undefined;
}

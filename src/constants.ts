/** Every account kind; `AccountKind` is derived from it. */
export const ACCOUNT_KINDS = [
  "new",
  "old",
  "virtual",
  "lifetime",
  "incoming-only",
  "merged-legacy",
] as const;

/**
 * Every ledger subject (계정과목) category; `SubjectCategory` is derived from it. The columns of
 * the KFTC table come in printed order, with `installment`, `trust` and `isa` before `other`.
 */
export const SUBJECT_CATEGORIES = [
  "ordinary",
  "treasury",
  "savings",
  "free-savings",
  "household-current",
  "current",
  "corporate-free",
  "yes",
  "linked",
  "installment",
  "trust",
  "isa",
  "other",
] as const;

/** Every institution category; `InstitutionCategory` is derived from it. */
export const INSTITUTION_CATEGORIES = ["bank", "non-bank", "securities", "clearing"] as const;

/** Every confidence level, highest first; `Confidence` is derived from it. */
export const CONFIDENCE_LEVELS = ["high", "medium", "low"] as const;

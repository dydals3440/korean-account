import type { AccountKind, SubjectCategory } from "./types";

/**
 * Korean name of every `AccountKind`.
 *
 * @example
 * accountKindLabels["incoming-only"]; // => "입금전용"
 */
export const accountKindLabels = {
  new: "신계좌",
  old: "구계좌",
  virtual: "가상계좌",
  lifetime: "평생계좌",
  "incoming-only": "입금전용",
  "merged-legacy": "합병 전 계좌",
} as const satisfies Record<AccountKind, string>;

/**
 * Korean name of every `SubjectCategory`; the default `label` of a subject.
 *
 * @example
 * subjectCategoryLabels.savings; // => "저축예금"
 */
export const subjectCategoryLabels = {
  ordinary: "보통예금",
  treasury: "국고",
  savings: "저축예금",
  "free-savings": "자유저축",
  "household-current": "가계당좌",
  current: "당좌",
  "corporate-free": "기업자유",
  yes: "YES",
  linked: "연계예금",
  installment: "적금",
  trust: "신탁",
  isa: "ISA",
  other: "기타",
} as const satisfies Record<SubjectCategory, string>;

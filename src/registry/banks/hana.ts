import { defineInstitution } from "../../define";
import type { AccountPattern } from "../../types";
import {
  DEPOSIT_ONLY_SERVICES,
  EVERY_SERVICE,
  REGULAR_ACCOUNT_SERVICES,
  VIRTUAL_COLLECTION_SERVICES,
  VIRTUAL_DEPOSIT_SERVICES,
} from "../service-presets";

const FOURTEEN_DIGITS = {
  template: "XXX-XXXXXX-XXXSS",
  conditions: [{ start: 3, oneOf: ["9"] }],
} as const satisfies Partial<AccountPattern>;

/** KFTC table p.11 (081) and, for the former Korea Exchange Bank, p.2 (005). */
export const hana = defineInstitution({
  id: "hana",
  code: "081",
  aliasCodes: ["005", "025", "033", "080", "082"],
  nameKo: "하나은행",
  nameEn: "Hana Bank",
  category: "bank",
  aliases: ["하나", "KEB하나", "하나은행", "외환은행"],
  userBaseMillions: 18,
  patterns: [
    {
      ...FOURTEEN_DIGITS,
      kind: "new",
      services: EVERY_SERVICE,
      subjects: [
        { category: "ordinary", codes: ["05"] },
        { category: "savings", codes: ["07"] },
        { category: "free-savings", codes: ["08"] },
        { category: "household-current", codes: ["02"] },
        { category: "current", codes: ["01"] },
        { category: "corporate-free", codes: ["04"] },
      ],
    },
    {
      ...FOURTEEN_DIGITS,
      kind: "incoming-only",
      services: VIRTUAL_COLLECTION_SERVICES,
      subjects: [{ category: "isa", codes: ["60"] }],
    },
    {
      ...FOURTEEN_DIGITS,
      kind: "virtual",
      services: EVERY_SERVICE,
      subjects: [{ category: "linked", codes: ["94"], label: "증권가상계좌" }],
    },
    {
      ...FOURTEEN_DIGITS,
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      subjects: [{ category: "other", codes: ["37"], label: "일반가상계좌" }],
    },
    {
      template: "SSS-XXXXXX-XXX",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["611"] },
        { category: "treasury", codes: ["610"] },
        { category: "savings", codes: ["620"] },
        { category: "household-current", codes: ["600"] },
        { category: "current", codes: ["601"] },
        { category: "corporate-free", codes: ["630"] },
        { category: "yes", codes: ["621", "631"] },
      ],
    },
    {
      template: "SSS-XXXXXX-XXX",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [
        { category: "installment", codes: ["810"], label: "정기적금" },
        { category: "installment", codes: ["811"], label: "자유적립식적금" },
        { category: "installment", codes: ["817", "818"], label: "부금" },
        { category: "savings", codes: ["814"], label: "근로자우대저축" },
        { category: "savings", codes: ["815"], label: "장기주택마련저축" },
        { category: "trust", codes: ["704"], label: "기업금전신탁" },
        { category: "trust", codes: ["705"], label: "가계금전신탁" },
        { category: "trust", codes: ["707"], label: "노후연금신탁" },
        { category: "trust", codes: ["700", "703", "710~716"], label: "신탁기타" },
      ],
    },
    {
      template: "XXX-SS-XXXXX-X",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["13", "33"] },
        { category: "savings", codes: ["18", "38"] },
        { category: "free-savings", codes: ["19", "39"] },
        { category: "household-current", codes: ["26"] },
        { category: "current", codes: ["11"] },
        { category: "corporate-free", codes: ["22"] },
      ],
    },
    {
      template: "XXX-SS-XXXXX-X",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [
        { category: "installment", codes: ["15"], label: "정기적금" },
        { category: "installment", codes: ["23"], label: "부금" },
        { category: "savings", codes: ["24"], label: "근로자우대저축" },
        { category: "savings", codes: ["29"], label: "장기주택마련저축" },
        { category: "trust", codes: ["70"], label: "연금신탁" },
        { category: "trust", codes: ["73"], label: "적립식목적신탁" },
        { category: "trust", codes: ["74"], label: "기업금전신탁" },
        { category: "trust", codes: ["75"], label: "가계금전신탁" },
        { category: "trust", codes: ["77"], label: "노후연금신탁" },
      ],
    },
  ],
});

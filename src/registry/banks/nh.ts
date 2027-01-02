import { cmsServices, defineInstitution } from "../../define";
import type { AccountPattern, SubjectGroup } from "../../types";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

const TWO_DIGIT_SUBJECTS: readonly SubjectGroup[] = [
  { category: "ordinary", codes: ["01"] },
  { category: "savings", codes: ["02"] },
  { category: "free-savings", codes: ["12"] },
  { category: "household-current", codes: ["06"], label: "가계종합" },
  { category: "current", codes: ["05"] },
  { category: "corporate-free", codes: ["17"] },
];

const TWO_DIGIT_DEPOSIT_ONLY_SUBJECTS: readonly SubjectGroup[] = [
  {
    category: "installment",
    codes: ["04", "10", "14", "21", "24", "34", "45", "47", "49", "59", "80"],
  },
  { category: "trust", codes: ["28", "31", "43", "46", "79", "81", "86", "87", "88"] },
];

/** The last digit (계좌구분) separates NH Bank (1, 2) from the cooperatives (3, 4, 5). */
const THIRTEEN_DIGITS = {
  template: "SSS-XXXX-XXXX-XX",
  conditions: [{ start: 12, oneOf: ["1", "2"] }],
} as const satisfies Partial<AccountPattern>;

/** KFTC table p.4. */
export const nh = defineInstitution({
  id: "nh",
  code: "011",
  aliasCodes: ["010", "016"],
  nameKo: "NH농협은행",
  nameEn: "NongHyup Bank",
  category: "bank",
  aliases: ["농협", "NH", "NH농협", "농협은행"],
  userBaseMillions: 25,
  patterns: [
    {
      ...THIRTEEN_DIGITS,
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["301"] },
        { category: "savings", codes: ["302"] },
        { category: "free-savings", codes: ["312"] },
        { category: "household-current", codes: ["306"] },
        { category: "current", codes: ["305"] },
        { category: "corporate-free", codes: ["317"] },
      ],
    },
    {
      ...THIRTEEN_DIGITS,
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [
        {
          category: "installment",
          codes: ["304", "310", "314", "321", "324", "334", "345", "347", "349", "359", "380"],
        },
        {
          category: "trust",
          codes: ["028", "031", "043", "046", "079", "081", "086", "087", "088"],
        },
      ],
    },
    {
      template: "XXX-SS-XXXXX-X",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: TWO_DIGIT_SUBJECTS,
    },
    {
      template: "XXX-SS-XXXXX-X",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: TWO_DIGIT_DEPOSIT_ONLY_SUBJECTS,
    },
    {
      template: "XXXX-SS-XXXXX-X",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: TWO_DIGIT_SUBJECTS,
    },
    {
      template: "XXXX-SS-XXXXX-X",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: TWO_DIGIT_DEPOSIT_ONLY_SUBJECTS,
    },
    {
      template: "SSS-XXXX-XXXX-XX-X",
      kind: "virtual",
      services: cmsServices("virtualAccount", "directDebit"),
      subjects: [{ category: "ordinary", codes: ["790", "791"] }],
    },
    {
      template: "XXXXXX-SS-XXXXX-X",
      kind: "virtual",
      services: cmsServices("virtualAccount", "directDebit"),
      subjects: [{ category: "ordinary", codes: ["64", "65"] }],
    },
  ],
});

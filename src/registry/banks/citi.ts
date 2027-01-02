import { cmsServices, defineInstitution } from "../../define";
import type { SubjectGroup } from "../../types";
import { REGULAR_ACCOUNT_SERVICES, VIRTUAL_DEPOSIT_SERVICES } from "../service-presets";

/** Shared by the integrated 13-digit format and the former KorAm Bank's 11-digit one. */
const INTEGRATED_SUBJECTS: readonly SubjectGroup[] = [
  { category: "ordinary", codes: ["01", "11", "21", "25", "31", "42", "51", "71", "81"] },
  { category: "treasury", codes: ["23"] },
  { category: "savings", codes: ["05", "06", "15", "26", "29"] },
  { category: "free-savings", codes: ["07", "27", "55"] },
  { category: "current", codes: ["03", "13", "33", "41", "43", "53", "63"] },
  { category: "corporate-free", codes: ["24"] },
  { category: "household-current", codes: ["99"], label: "가계종합예금" },
];

const INTEGRATED_VIRTUAL_SUBJECTS: readonly SubjectGroup[] = [
  { category: "other", codes: ["91", "92"], label: "가상계좌" },
];

/** KFTC table p.6; the 10-digit formats belong to the former Citibank Korea (053). */
export const citi = defineInstitution({
  id: "citi",
  code: "027",
  aliasCodes: ["036", "053"],
  nameKo: "한국씨티은행",
  nameEn: "Citibank Korea",
  category: "bank",
  aliases: ["씨티", "Citi", "씨티은행"],
  userBaseMillions: 0.5,
  patterns: [
    {
      template: "XXX-XXXXX-SS-X-XX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: INTEGRATED_SUBJECTS,
    },
    {
      template: "XXX-XXXXX-SS-X-XX",
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      subjects: INTEGRATED_VIRTUAL_SUBJECTS,
    },
    {
      template: "X-XXXXXX-X-SS-XX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["25"] },
        { category: "current", codes: ["41"] },
        { category: "corporate-free", codes: ["24"] },
        { category: "installment", codes: ["18"] },
      ],
    },
    {
      template: "XXX-XXXXX-SS-X",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: INTEGRATED_SUBJECTS,
    },
    {
      template: "XXX-XXXXX-SS-X",
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      subjects: INTEGRATED_VIRTUAL_SUBJECTS,
    },
    {
      template: "S-XXXXXX-XX-X",
      kind: "merged-legacy",
      services: cmsServices("directDebit", "directCredit"),
      subjects: [
        { category: "ordinary", codes: ["5"] },
        { category: "household-current", codes: ["0"], label: "가계종합예금" },
      ],
    },
    {
      template: "XX-SS-XXXXX-X",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        {
          category: "ordinary",
          codes: [
            "20",
            "21",
            "32",
            "34",
            "36~38",
            "42",
            "46",
            "70",
            "71",
            "73~78",
            "80",
            "81",
            "83",
            "84~88",
            "91~96",
            "99",
          ],
        },
        { category: "savings", codes: ["30", "33", "35", "41", "43~45", "50~58", "63", "64"] },
        { category: "free-savings", codes: ["60~62", "65~69"] },
        { category: "current", codes: ["01~19"] },
        { category: "corporate-free", codes: ["59"] },
        { category: "household-current", codes: ["40", "48"], label: "가계종합예금" },
      ],
    },
    {
      template: "XX-SS-XXXXX-X",
      kind: "merged-legacy",
      services: cmsServices("directDebit", "directCredit"),
      subjects: [{ category: "current", codes: ["00"] }],
    },
  ],
});

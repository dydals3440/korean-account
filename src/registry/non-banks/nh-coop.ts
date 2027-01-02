import { cmsServices, defineInstitution } from "../../define";
import type { AccountPattern } from "../../types";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** The last digit (계좌구분) separates the cooperatives (3, 4, 5) from NH Bank (1, 2). */
const THIRTEEN_DIGITS = {
  template: "SSS-XXXX-XXXX-XX",
  conditions: [{ start: 12, oneOf: ["3", "4", "5"] }],
} as const satisfies Partial<AccountPattern>;

/** KFTC table p.4, printed as 농협중앙회. */
export const nhCoop = defineInstitution({
  id: "nh-coop",
  code: "012",
  aliasCodes: ["013", "014", "015", "017", "018"],
  nameKo: "지역농축협",
  nameEn: "Regional NongHyup Cooperatives",
  category: "non-bank",
  aliases: ["농협중앙회", "지역농협", "단위농협", "농축협", "축협"],
  userBaseMillions: 18,
  patterns: [
    {
      ...THIRTEEN_DIGITS,
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["351"] },
        { category: "savings", codes: ["352"] },
        { category: "free-savings", codes: ["356"] },
        { category: "corporate-free", codes: ["355"] },
      ],
    },
    {
      ...THIRTEEN_DIGITS,
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [
        { category: "installment", codes: ["354", "360", "384", "394", "398"] },
        { category: "trust", codes: ["028"] },
      ],
    },
    {
      template: "XXXXXX-SS-XXXXX-X",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["51"] },
        { category: "savings", codes: ["52"] },
        { category: "free-savings", codes: ["56"] },
        { category: "corporate-free", codes: ["55"] },
      ],
    },
    {
      template: "SSS-XXXX-XXXX-XX-X",
      kind: "virtual",
      services: cmsServices("virtualAccount", "directDebit"),
      subjects: [{ category: "ordinary", codes: ["792"] }],
    },
    {
      template: "XXXXXX-SS-XXXXX-X",
      kind: "virtual",
      services: cmsServices("virtualAccount", "directDebit"),
      subjects: [{ category: "ordinary", codes: ["66", "67"] }],
    },
  ],
});

import { cmsServices, defineInstitution } from "../../define";
import type { AccountPattern } from "../../types";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

const FOURTEEN_DIGITS = {
  template: "XXX-XX-SS-XXXXXX-X",
  kind: "new",
  subjects: [
    { category: "ordinary", codes: ["13"] },
    { category: "savings", codes: ["21"] },
    { category: "free-savings", codes: ["22"] },
    { category: "corporate-free", codes: ["23"] },
  ],
} as const satisfies Partial<AccountPattern>;

/** Savings banks without additional services: OSB, DB, Daishin, KB and BNK. */
const WITHOUT_ADDITIONAL_SERVICES = ["003", "007", "063", "065", "130"];

/** KFTC table p.9. */
export const savingsBank = defineInstitution({
  id: "savings-bank",
  code: "050",
  nameKo: "상호저축은행",
  nameEn: "Mutual Savings Bank",
  category: "non-bank",
  aliases: ["저축은행", "상호저축은행", "SBI저축", "OK저축", "웰컴저축"],
  userBaseMillions: 6,
  patterns: [
    {
      ...FOURTEEN_DIGITS,
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 0, noneOf: WITHOUT_ADDITIONAL_SERVICES }],
    },
    {
      ...FOURTEEN_DIGITS,
      services: cmsServices("directDebit", "directCredit"),
      conditions: [{ start: 0, oneOf: WITHOUT_ADDITIONAL_SERVICES }],
    },
  ],
});

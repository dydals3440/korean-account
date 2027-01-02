import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.8. */
export const jeonbuk = defineInstitution({
  id: "jeonbuk",
  code: "037",
  nameKo: "전북은행",
  nameEn: "Jeonbuk Bank",
  category: "bank",
  aliases: ["전북", "JB전북"],
  userBaseMillions: 1.2,
  patterns: [
    {
      template: "X-SSS-XX-XXXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["013"] },
        { category: "savings", codes: ["021"] },
        { category: "household-current", codes: ["012"] },
        { category: "current", codes: ["011"] },
        { category: "corporate-free", codes: ["023"] },
      ],
    },
    {
      template: "XXX-SS-XXXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["02", "13"] },
        { category: "treasury", codes: ["15"] },
        { category: "savings", codes: ["21", "22", "35", "37"] },
        { category: "household-current", codes: ["03", "12"] },
        { category: "current", codes: ["01", "11"] },
        { category: "corporate-free", codes: ["23", "36"] },
      ],
    },
  ],
});

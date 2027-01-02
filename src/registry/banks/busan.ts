import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.7. */
export const busan = defineInstitution({
  id: "busan",
  code: "032",
  nameKo: "부산은행",
  nameEn: "Busan Bank",
  category: "bank",
  aliases: ["부산", "BNK부산"],
  userBaseMillions: 3.3,
  patterns: [
    {
      template: "SSS-XXXX-XXXX-XX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["101"] },
        { category: "savings", codes: ["102"] },
        { category: "free-savings", codes: ["112"] },
        { category: "household-current", codes: ["103"] },
        { category: "current", codes: ["109"] },
        { category: "corporate-free", codes: ["113"] },
      ],
    },
    {
      template: "XXX-SS-XXXXXX-X",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["01"] },
        { category: "savings", codes: ["02"] },
        { category: "savings", codes: ["11"], label: "국민주청약저축예금" },
        { category: "free-savings", codes: ["12"] },
        { category: "household-current", codes: ["03"] },
        { category: "current", codes: ["09"] },
        { category: "corporate-free", codes: ["13"] },
      ],
    },
  ],
});

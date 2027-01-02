import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES, VIRTUAL_DEPOSIT_SERVICES } from "../service-presets";

/** KFTC table p.13. */
export const toss = defineInstitution({
  id: "toss",
  code: "092",
  nameKo: "토스뱅크",
  nameEn: "Toss Bank",
  category: "bank",
  aliases: ["토스", "토스뱅크"],
  userBaseMillions: 13.8,
  patterns: [
    {
      template: "SSSX-XXXX-XXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["100"] },
        { category: "corporate-free", codes: ["150"] },
      ],
    },
    {
      template: "XXXX-XXXX-XXXX",
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      conditions: [{ start: 0, oneOf: ["17", "19"] }],
    },
  ],
});

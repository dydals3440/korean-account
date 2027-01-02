import { defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.8. */
export const gwangju = defineInstitution({
  id: "gwangju",
  code: "034",
  nameKo: "광주은행",
  nameEn: "Gwangju Bank",
  category: "bank",
  aliases: ["광주", "광주은행", "JB광주"],
  userBaseMillions: 1.5,
  patterns: [
    {
      template: "X-SSS-XXXXXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["107", "109"] },
        { category: "savings", codes: ["121"] },
        { category: "household-current", codes: ["103"] },
        { category: "current", codes: ["101"] },
        { category: "corporate-free", codes: ["127"] },
      ],
    },
    {
      template: "XXX-SSS-XXXXX-X",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["107", "108"] },
        { category: "treasury", codes: ["109"] },
        { category: "savings", codes: ["121", "123", "124"] },
        { category: "free-savings", codes: ["122"] },
        { category: "household-current", codes: ["103"] },
        { category: "current", codes: ["101"] },
        { category: "corporate-free", codes: ["127"] },
      ],
    },
    {
      template: "XXX-SSS-XXXXX-X",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [{ category: "isa", codes: ["716"] }],
    },
    {
      template: "XXX-SSS-XXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "other", codes: ["731"] }],
    },
  ],
});

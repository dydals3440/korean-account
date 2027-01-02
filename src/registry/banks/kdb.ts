import { defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.1. */
export const kdb = defineInstitution({
  id: "kdb",
  code: "002",
  nameKo: "KDB산업은행",
  nameEn: "Korea Development Bank",
  category: "bank",
  aliases: ["산업은행", "KDB", "산은"],
  userBaseMillions: 0.5,
  patterns: [
    {
      template: "XXX-SS-XXXXX-X",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["13"] },
        { category: "savings", codes: ["20"] },
        { category: "free-savings", codes: ["19"] },
        { category: "current", codes: ["11"] },
        { category: "corporate-free", codes: ["22"] },
      ],
    },
    {
      template: "SSS-XXXXXXX-X-XXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["013"] },
        { category: "savings", codes: ["020"] },
        { category: "free-savings", codes: ["019"] },
        { category: "current", codes: ["011"] },
        { category: "corporate-free", codes: ["022"] },
      ],
    },
    {
      template: "SSS-XXXXXXXX-XXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "savings", codes: ["010"] }],
    },
    {
      template: "SSS-XXXXXXXX-XXX",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [{ category: "installment", codes: ["036"], label: "정기적금" }],
    },
  ],
});

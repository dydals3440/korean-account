import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.8. */
export const gyeongnam = defineInstitution({
  id: "gyeongnam",
  code: "039",
  nameKo: "경남은행",
  nameEn: "Gyeongnam Bank",
  category: "bank",
  aliases: ["경남", "BNK경남"],
  userBaseMillions: 2,
  patterns: [
    {
      template: "SSS-XXXXXXXXX-X",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["207"] },
        { category: "treasury", codes: ["209"] },
        { category: "savings", codes: ["221"] },
        { category: "free-savings", codes: ["222"] },
        { category: "household-current", codes: ["203"] },
        { category: "current", codes: ["201"] },
        { category: "corporate-free", codes: ["235"] },
        { category: "other", codes: ["220"], label: "일일BEST" },
        { category: "other", codes: ["232"], label: "기업BEST" },
      ],
    },
    {
      template: "XXX-SS-XXXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["07"] },
        { category: "treasury", codes: ["09"] },
        { category: "savings", codes: ["21"] },
        { category: "free-savings", codes: ["22"] },
        { category: "household-current", codes: ["03"] },
        { category: "current", codes: ["01"] },
        { category: "corporate-free", codes: ["35"] },
        { category: "other", codes: ["20"], label: "일일BEST" },
        { category: "other", codes: ["32"], label: "기업BEST" },
      ],
    },
  ],
});

import { defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, EVERY_SERVICE, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.5; the merged formats come from Commercial, Hanil and Peace Bank, in that order. */
export const woori = defineInstitution({
  id: "woori",
  code: "020",
  aliasCodes: ["022", "024", "083", "084"],
  nameKo: "우리은행",
  nameEn: "Woori Bank",
  category: "bank",
  aliases: ["우리"],
  userBaseMillions: 19,
  patterns: [
    {
      template: "XSSS-XXX-XXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["006"] },
        { category: "treasury", codes: ["007"] },
        { category: "savings", codes: ["002"] },
        { category: "household-current", codes: ["004"] },
        { category: "current", codes: ["003"] },
        { category: "corporate-free", codes: ["005"] },
      ],
    },
    {
      template: "XXX-XXXXXX-SS-XX-X",
      kind: "virtual",
      services: EVERY_SERVICE,
      subjects: [
        { category: "ordinary", codes: ["18"], label: "가상보통예금" },
        { category: "current", codes: ["92"], label: "가상당좌예금" },
      ],
    },
    {
      template: "XXX-SS-XXXXX-X",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["05"] },
        { category: "savings", codes: ["06", "07"] },
        { category: "free-savings", codes: ["08"] },
        { category: "household-current", codes: ["02"] },
        { category: "current", codes: ["01"] },
        { category: "corporate-free", codes: ["04"] },
      ],
    },
    {
      template: "XXX-XXXXXX-SS-XX-X",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["01"] },
        { category: "treasury", codes: ["15"] },
        { category: "savings", codes: ["02"] },
        { category: "free-savings", codes: ["12"] },
        { category: "household-current", codes: ["04"] },
        { category: "current", codes: ["03"] },
        { category: "corporate-free", codes: ["13"] },
      ],
    },
    {
      template: "XXX-SS-XXXXXX-X",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["01"] },
        { category: "savings", codes: ["21"] },
        { category: "free-savings", codes: ["24"] },
        { category: "household-current", codes: ["05"] },
        { category: "current", codes: ["04"] },
        { category: "corporate-free", codes: ["25"] },
      ],
    },
    {
      template: "XXX-SS-XXXXXX-X",
      kind: "merged-legacy",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [{ category: "linked", codes: ["09"] }],
    },
  ],
});

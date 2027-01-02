import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES, VIRTUAL_COLLECTION_SERVICES } from "../service-presets";

/** KFTC table p.5. */
export const sc = defineInstitution({
  id: "sc",
  code: "023",
  nameKo: "SC제일은행",
  nameEn: "SC First Bank",
  category: "bank",
  aliases: ["SC", "제일은행", "SC제일", "스탠다드차타드"],
  userBaseMillions: 2,
  patterns: [
    {
      template: "XXX-SS-XXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["10"] },
        { category: "savings", codes: ["20"] },
        { category: "household-current", codes: ["30"] },
      ],
    },
    {
      template: "XXX-SS-XXXXXX",
      kind: "virtual",
      services: VIRTUAL_COLLECTION_SERVICES,
      subjects: [{ category: "ordinary", codes: ["15"] }],
    },
    {
      template: "XXX-SS-XXXXXXXXX",
      kind: "virtual",
      services: VIRTUAL_COLLECTION_SERVICES,
      subjects: [{ category: "ordinary", codes: ["16"] }],
    },
  ],
});

import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.8. */
export const jeju = defineInstitution({
  id: "jeju",
  code: "035",
  nameKo: "제주은행",
  nameEn: "Jeju Bank",
  category: "bank",
  aliases: ["제주"],
  userBaseMillions: 0.4,
  patterns: [
    {
      template: "SSS-XXXXXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["700~706"] },
        { category: "savings", codes: ["770~779"] },
        { category: "free-savings", codes: ["769"] },
        { category: "household-current", codes: ["711", "712"] },
        { category: "current", codes: ["713", "714"] },
        { category: "corporate-free", codes: ["707~709"] },
      ],
    },
    {
      template: "XX-SS-XXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["01"] },
        { category: "savings", codes: ["02"] },
        { category: "free-savings", codes: ["03"] },
        { category: "household-current", codes: ["04"] },
        { category: "current", codes: ["05"] },
        { category: "corporate-free", codes: ["13"] },
      ],
    },
  ],
});

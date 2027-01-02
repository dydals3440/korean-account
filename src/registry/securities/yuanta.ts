import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.14. */
export const yuanta = defineInstitution({
  id: "yuanta",
  code: "209",
  nameKo: "유안타증권",
  nameEn: "Yuanta Securities",
  category: "securities",
  aliases: ["유안타", "동양증권"],
  userBaseMillions: 5,
  patterns: [
    { template: "XXXX-XXXX-XXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    {
      template: "XXX-SS-XXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "other", codes: ["01", "06", "53", "71", "76"] }],
    },
  ],
});

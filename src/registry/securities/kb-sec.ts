import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.14. */
export const kbSec = defineInstitution({
  id: "kb-sec",
  code: "218",
  aliasCodes: ["226"],
  nameKo: "KB증권",
  nameEn: "KB Securities",
  category: "securities",
  aliases: ["KB증권", "현대증권"],
  userBaseMillions: 12,
  patterns: [
    { template: "XXX-XXX-XXX-XX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXX-XXX-XXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    {
      template: "XXX-SS-XXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        {
          category: "other",
          codes: ["01", "06", "07", "10", "11", "12", "16", "30", "40", "45", "50", "55", "61~69"],
        },
      ],
    },
  ],
});

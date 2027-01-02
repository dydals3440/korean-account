import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.16. The first digit separates the two 11-digit formats. */
export const kyoboSec = defineInstitution({
  id: "kyobo-sec",
  code: "261",
  nameKo: "교보증권",
  nameEn: "Kyobo Securities",
  category: "securities",
  aliases: ["교보증권"],
  userBaseMillions: 3,
  patterns: [
    {
      template: "XXXX-XXXX-X-XX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 0, noneOf: ["0"] }],
    },
    {
      template: "XXX-SS-XXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 0, oneOf: ["0"] }],
      subjects: [
        { category: "other", codes: ["01", "31", "35", "51", "53", "54", "60~69", "71", "80"] },
      ],
    },
  ],
});

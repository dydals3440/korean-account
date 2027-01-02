import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.16. Subject codes 01–99 only exclude 00, so they are a condition here. */
export const imSec = defineInstitution({
  id: "im-sec",
  code: "262",
  nameKo: "아이엠증권",
  nameEn: "iM Securities",
  category: "securities",
  aliases: ["아이엠증권", "iM증권", "하이투자증권"],
  userBaseMillions: 2.8,
  patterns: [
    {
      template: "XXXX-XXXX-XX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 8, noneOf: ["00"] }],
    },
  ],
});

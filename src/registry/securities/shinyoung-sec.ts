import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.19. */
export const shinyoungSec = defineInstitution({
  id: "shinyoung-sec",
  code: "291",
  nameKo: "신영증권",
  nameEn: "Shinyoung Securities",
  category: "securities",
  aliases: ["신영증권"],
  userBaseMillions: 1.5,
  patterns: [
    { template: "XXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

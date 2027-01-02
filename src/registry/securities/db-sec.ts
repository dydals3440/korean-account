import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.18. */
export const dbSec = defineInstitution({
  id: "db-sec",
  code: "279",
  nameKo: "DB증권",
  nameEn: "DB Securities",
  category: "securities",
  aliases: ["DB증권", "DB금융투자", "동부증권"],
  userBaseMillions: 2,
  patterns: [
    { template: "XXX-XX-XXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXX-XX-XXXX-XX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

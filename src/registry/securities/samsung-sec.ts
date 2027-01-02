import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.15. */
export const samsungSec = defineInstitution({
  id: "samsung-sec",
  code: "240",
  nameKo: "삼성증권",
  nameEn: "Samsung Securities",
  category: "securities",
  aliases: ["삼성증권"],
  userBaseMillions: 12.5,
  patterns: [
    { template: "XXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "X-XXXXX-XXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

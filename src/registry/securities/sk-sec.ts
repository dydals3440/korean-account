import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.17. */
export const skSec = defineInstitution({
  id: "sk-sec",
  code: "266",
  nameKo: "SK증권",
  nameEn: "SK Securities",
  category: "securities",
  aliases: ["SK증권"],
  userBaseMillions: 3.8,
  patterns: [
    { template: "XXXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

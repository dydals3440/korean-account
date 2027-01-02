import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.16. */
export const kis = defineInstitution({
  id: "kis",
  code: "243",
  nameKo: "한국투자증권",
  nameEn: "Korea Investment & Securities",
  category: "securities",
  aliases: ["한국투자증권", "한투", "KIS"],
  userBaseMillions: 11,
  patterns: [
    { template: "XXXXXXXX-XX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXX-XXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXX-XX-XXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.17. */
export const hanwhaInv = defineInstitution({
  id: "hanwha-inv",
  code: "269",
  nameKo: "한화투자증권",
  nameEn: "Hanwha Investment & Securities",
  category: "securities",
  aliases: ["한화투자증권", "한화투자"],
  userBaseMillions: 2.4,
  patterns: [
    { template: "XXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXX-XXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXX-XXXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.16. */
export const nhInv = defineInstitution({
  id: "nh-inv",
  code: "247",
  aliasCodes: ["289"],
  nameKo: "NH투자증권",
  nameEn: "NH Investment & Securities",
  category: "securities",
  aliases: ["NH투자", "NH투자증권", "NH농협증권"],
  userBaseMillions: 10.5,
  patterns: [{ template: "XXXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES }],
});

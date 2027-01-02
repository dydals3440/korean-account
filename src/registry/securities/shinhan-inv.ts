import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.18; its subject codes 01 and 11 were withdrawn in 2017. */
export const shinhanInv = defineInstitution({
  id: "shinhan-inv",
  code: "278",
  nameKo: "신한투자증권",
  nameEn: "Shinhan Securities",
  category: "securities",
  aliases: ["신한투자", "신한투자증권", "신한금융투자"],
  userBaseMillions: 9,
  patterns: [{ template: "XXX-XX-XXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES }],
});

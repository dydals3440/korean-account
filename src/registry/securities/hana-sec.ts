import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.17; its subject codes were withdrawn in 2016. */
export const hanaSec = defineInstitution({
  id: "hana-sec",
  code: "270",
  nameKo: "하나증권",
  nameEn: "Hana Securities",
  category: "securities",
  aliases: ["하나증권", "하나금융투자"],
  userBaseMillions: 4.8,
  patterns: [
    { template: "XXXXXXXX-XXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXX-XXX-XXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXX-X", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXX-X-XX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

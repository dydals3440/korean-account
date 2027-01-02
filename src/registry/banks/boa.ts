import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES, VIRTUAL_COLLECTION_SERVICES } from "../service-presets";

/** KFTC table p.10. */
export const boa = defineInstitution({
  id: "boa",
  code: "060",
  nameKo: "BOA은행",
  nameEn: "Bank of America",
  category: "bank",
  aliases: ["BOA", "Bank of America"],
  userBaseMillions: 0.01,
  patterns: [
    { template: "XXXX-XXXXX-XX-X", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    {
      template: "XXXX-XXXXXXXXXX",
      kind: "incoming-only",
      services: VIRTUAL_COLLECTION_SERVICES,
    },
  ],
});

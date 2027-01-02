import { cmsServices, defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES, VIRTUAL_DEPOSIT_SERVICES } from "../service-presets";

/** KFTC table p.13. */
export const kbank = defineInstitution({
  id: "kbank",
  code: "089",
  nameKo: "K뱅크",
  nameEn: "K Bank",
  category: "bank",
  aliases: ["K뱅크", "케이뱅크", "Kbank"],
  userBaseMillions: 15,
  patterns: [
    { template: "XXX-XXX-XXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    {
      template: "X-XXXXXXXXX",
      kind: "incoming-only",
      services: cmsServices("virtualAccount"),
      conditions: [{ start: 0, oneOf: ["9"] }],
    },
    { template: "XX-XXX-XXXX-XXXX", kind: "incoming-only", services: VIRTUAL_DEPOSIT_SERVICES },
    {
      template: "XXX-XXXX-XXX-XXXX",
      kind: "virtual",
      services: cmsServices("virtualAccount"),
      conditions: [{ start: 0, oneOf: ["7", "9"] }],
    },
    { template: "XXX-XXXX-XXX-XXXX", kind: "virtual", services: cmsServices("virtualAccount") },
  ],
});

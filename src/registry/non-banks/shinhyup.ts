import { cmsServices, defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, EVERY_SERVICE, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.9. */
export const shinhyup = defineInstitution({
  id: "shinhyup",
  code: "048",
  aliasCodes: ["047", "049"],
  nameKo: "신협중앙회",
  nameEn: "Credit Union Central",
  category: "non-bank",
  aliases: ["신협", "신용협동조합", "CU"],
  userBaseMillions: 12,
  patterns: [
    {
      template: "SSS-XXX-XXXXX-X",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        {
          category: "ordinary",
          codes: ["131", "132", "134", "731", "137", "138", "142", "144", "145"],
        },
        { category: "free-savings", codes: ["133", "136"] },
        { category: "corporate-free", codes: ["135"] },
      ],
    },
    {
      template: "SSS-XXX-XXXXX-X",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["110"] },
        { category: "savings", codes: ["177"] },
        { category: "installment", codes: ["170", "171", "172", "173", "174", "178"] },
      ],
    },
    {
      template: "SSS-XXX-XXXXX-X",
      kind: "virtual",
      services: EVERY_SERVICE,
      subjects: [{ category: "ordinary", codes: ["910"], label: "가상계좌" }],
    },
    { template: "XXX-XXX-XXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXX-XXXX-XXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    {
      template: "XXXXX-SS-XXXXX-X",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "ordinary", codes: ["12", "13"] }],
    },
    {
      template: "XXXXX-SS-XXXXXX-X",
      kind: "incoming-only",
      services: cmsServices("directCredit"),
      subjects: [{ category: "ordinary", codes: ["14"] }],
    },
  ],
});

import { cmsServices, defineInstitution } from "../../define";
import type { SubjectGroup } from "../../types";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

const SUBJECTS: readonly SubjectGroup[] = [
  { category: "ordinary", codes: ["01"] },
  { category: "savings", codes: ["02", "03", "13"] },
  { category: "household-current", codes: ["07"] },
  { category: "current", codes: ["06"] },
  { category: "corporate-free", codes: ["04"] },
];

/** KFTC table p.1. */
export const ibk = defineInstitution({
  id: "ibk",
  code: "003",
  aliasCodes: ["043"],
  nameKo: "IBK기업은행",
  nameEn: "Industrial Bank of Korea",
  category: "bank",
  aliases: ["IBK", "기업은행", "기업"],
  userBaseMillions: 8,
  patterns: [
    {
      template: "XXX-XXXXXX-SS-XX-X",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: SUBJECTS,
    },
    {
      template: "XXX-SS-XXXXXX-X",
      kind: "old",
      services: cmsServices("directDebit", "directCredit"),
      subjects: SUBJECTS,
    },
    { template: "XXXXXXXX-XX", kind: "lifetime", services: cmsServices() },
    { template: "XXX-XXXXXXXX", kind: "lifetime", services: cmsServices() },
  ],
});

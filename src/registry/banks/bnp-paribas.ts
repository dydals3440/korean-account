import { cmsServices, defineInstitution } from "../../define";

/** KFTC table p.10. */
export const bnpParibas = defineInstitution({
  id: "bnp-paribas",
  code: "061",
  nameKo: "비엔피파리바은행",
  nameEn: "BNP Paribas",
  category: "bank",
  aliases: ["BNP", "BNP파리바"],
  userBaseMillions: 0.01,
  patterns: [
    {
      template: "XXXXX-XXXXXX-XXX",
      kind: "new",
      services: cmsServices("directDebit", "directCredit"),
    },
  ],
});

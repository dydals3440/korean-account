import { cmsServices, defineInstitution } from "../../define";

/** KFTC table p.18. */
export const kakaopaySec = defineInstitution({
  id: "kakaopay-sec",
  code: "288",
  nameKo: "카카오페이증권",
  nameEn: "KakaoPay Securities",
  category: "securities",
  aliases: ["카카오페이증권", "카카오페이"],
  userBaseMillions: 8.6,
  patterns: [
    {
      template: "XXXXXXXXXXX",
      kind: "new",
      services: cmsServices("directDebit", "directCredit"),
    },
  ],
});

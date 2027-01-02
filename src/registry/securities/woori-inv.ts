import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.19; product code 11 is listed only in the change history (p.21). */
export const wooriInv = defineInstitution({
  id: "woori-inv",
  code: "294",
  nameKo: "우리투자증권",
  nameEn: "Woori Investment & Securities",
  category: "securities",
  aliases: ["우리투자증권", "우리투자", "한국포스증권"],
  userBaseMillions: 4,
  patterns: [
    {
      template: "XXX-SS-XXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "other", codes: ["11"], label: "통합매매계좌" }],
    },
    { template: "XXX-XX-XXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

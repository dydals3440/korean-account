import { defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.19; the ISA code 24 is listed only in the change history (p.21). */
export const capeInv = defineInstitution({
  id: "cape-inv",
  code: "292",
  nameKo: "케이프투자증권",
  nameEn: "Cape Investment & Securities",
  category: "securities",
  aliases: ["케이프투자증권", "케이프", "LIG투자증권"],
  userBaseMillions: 0.8,
  patterns: [
    {
      template: "XXX-SS-XXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "other", codes: ["01", "11", "33", "55", "75", "76", "77", "78", "88"] },
        { category: "isa", codes: ["24"], label: "중개형 ISA" },
      ],
    },
    {
      template: "XXX-SS-XXXXXX-XXX",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [{ category: "other", codes: ["87", "88"] }],
    },
  ],
});

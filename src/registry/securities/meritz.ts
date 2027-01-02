import { defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.18; the 10-digit subject codes were given up in 2012. */
export const meritz = defineInstitution({
  id: "meritz",
  code: "287",
  aliasCodes: ["268"],
  nameKo: "메리츠증권",
  nameEn: "Meritz Securities",
  category: "securities",
  aliases: ["메리츠", "메리츠증권", "아이엠투자증권", "메리츠종합금융증권"],
  userBaseMillions: 3.6,
  patterns: [
    {
      template: "XXXX-XXXX-XX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 8, noneOf: ["00"] }],
    },
    {
      template: "XXX-SS-XXXXXX",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "other", codes: ["01", "53", "54", "88"] }],
    },
    {
      template: "XXX-SS-XXXXXX",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [{ category: "other", codes: ["21"] }],
    },
  ],
});

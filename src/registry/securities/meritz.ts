import { cmsServices, defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.18. Subject codes belong to numbers opened before 2012-07-26. */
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
      template: "XXXX-XXXX-SS",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "other", codes: ["15", "16"] }],
    },
    {
      template: "XXXX-XXXX-SS",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [
        {
          category: "other",
          codes: ["11", "21", "22", "23", "31", "41", "42", "61", "71", "99"],
        },
      ],
    },
    {
      template: "XXXX-XXXX-SS",
      kind: "old",
      services: cmsServices(),
      subjects: [{ category: "other", codes: ["62", "63", "64", "65", "66"] }],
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

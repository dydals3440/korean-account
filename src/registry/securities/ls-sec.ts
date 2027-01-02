import { defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.17. */
export const lsSec = defineInstitution({
  id: "ls-sec",
  code: "265",
  nameKo: "엘에스투자증권",
  nameEn: "LS Securities",
  category: "securities",
  aliases: ["엘에스투자증권", "LS투자증권", "이베스트투자증권", "이베스트", "엘에스증권"],
  userBaseMillions: 3,
  patterns: [
    { template: "XXXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    {
      template: "XXX-SS-XXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "other", codes: ["01", "11", "45", "51", "55", "56"] }],
    },
    {
      template: "XXX-SS-XXXXXX",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [{ category: "other", codes: ["65", "77", "78"] }],
    },
  ],
});

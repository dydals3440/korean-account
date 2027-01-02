import { defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.15; since 2017 only 12 digits without a subject code can be registered. */
export const miraeAsset = defineInstitution({
  id: "mirae-asset",
  code: "238",
  aliasCodes: ["230"],
  nameKo: "미래에셋증권",
  nameEn: "Mirae Asset Securities",
  category: "securities",
  aliases: ["미래에셋", "미래에셋대우"],
  userBaseMillions: 13,
  patterns: [
    { template: "XXXXXXXXXXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
    {
      template: "XXX-SS-XXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "other", codes: ["01", "46", "77", "99"] }],
    },
    {
      template: "XXX-SS-XXXXXX",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [{ category: "other", codes: ["31", "44", "51"] }],
    },
    { template: "XXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

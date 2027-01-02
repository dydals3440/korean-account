import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES, VIRTUAL_DEPOSIT_SERVICES } from "../service-presets";
import { SUHYUP_COOP_CODES } from "../suhyup-codes";

/** KFTC table p.3. */
export const suhyup = defineInstitution({
  id: "suhyup",
  code: "007",
  aliasCodes: ["009"],
  nameKo: "수협은행",
  nameEn: "Suhyup Bank",
  category: "bank",
  aliases: ["수협"],
  userBaseMillions: 1.5,
  patterns: [
    {
      template: "XXX-XXXXXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 0, noneOf: SUHYUP_COOP_CODES.twelveDigits }],
    },
    {
      template: "XXX-XX-XXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 3, noneOf: SUHYUP_COOP_CODES.elevenDigits }],
    },
    {
      template: "XXX-XXXXXXXXXXX",
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      conditions: [{ start: 0, noneOf: SUHYUP_COOP_CODES.fourteenDigits }],
    },
  ],
});

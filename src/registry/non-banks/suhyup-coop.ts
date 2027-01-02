import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES, VIRTUAL_DEPOSIT_SERVICES } from "../service-presets";
import { SUHYUP_COOP_CODES } from "../suhyup-codes";

/** KFTC table p.3. */
export const suhyupCoop = defineInstitution({
  id: "suhyup-coop",
  code: "030",
  aliasCodes: ["069", "070"],
  nameKo: "수협중앙회",
  nameEn: "Suhyup Central",
  category: "non-bank",
  aliases: ["수협중앙회", "단위수협"],
  userBaseMillions: 1.5,
  patterns: [
    {
      template: "X-XXXXXXXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 0, oneOf: SUHYUP_COOP_CODES.twelveDigits }],
    },
    {
      template: "XXX-XX-XXXXXX",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 3, oneOf: SUHYUP_COOP_CODES.elevenDigits }],
    },
    {
      template: "XXX-XXXXXXXXXXX",
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      conditions: [{ start: 0, oneOf: SUHYUP_COOP_CODES.fourteenDigits }],
    },
  ],
});

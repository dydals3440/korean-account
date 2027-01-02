import { defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.19. */
export const bookookSec = defineInstitution({
  id: "bookook-sec",
  code: "290",
  nameKo: "부국증권",
  nameEn: "Bookook Securities",
  category: "securities",
  aliases: ["부국증권"],
  userBaseMillions: 0.7,
  patterns: [
    {
      template: "XXX-SS-XXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "other", codes: ["01", "11", "30", "31", "46"] }],
    },
    {
      template: "XXX-SS-XXXXXX",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [{ category: "other", codes: ["33"] }],
    },
  ],
});

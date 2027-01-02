import { defineInstitution } from "../../define";
import { DEPOSIT_ONLY_SERVICES, REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.16. */
export const kiwoom = defineInstitution({
  id: "kiwoom",
  code: "264",
  nameKo: "키움증권",
  nameEn: "Kiwoom Securities",
  category: "securities",
  aliases: ["키움", "키움증권"],
  userBaseMillions: 14,
  patterns: [
    {
      template: "XXXX-XXXX-SS",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "other", codes: ["11", "21", "31", "41", "61", "71", "72", "98"] },
        { category: "other", codes: ["74"], label: "GFD계좌" },
      ],
    },
    {
      template: "XXXX-XXXX-SS",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [{ category: "isa", codes: ["50~59"] }],
    },
    { template: "XXXX-XXXX", kind: "new", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

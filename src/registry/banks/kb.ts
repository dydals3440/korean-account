import { cmsServices, defineInstitution } from "../../define";
import {
  EVERY_SERVICE,
  REGULAR_ACCOUNT_SERVICES,
  VIRTUAL_COLLECTION_SERVICES,
} from "../service-presets";

/** KFTC table p.1–2. */
export const kb = defineInstitution({
  id: "kb",
  code: "004",
  aliasCodes: ["006", "019", "029", "078", "079"],
  nameKo: "KB국민은행",
  nameEn: "KB Kookmin Bank",
  category: "bank",
  aliases: ["국민", "국민은행", "KB", "KB국민"],
  userBaseMillions: 32,
  patterns: [
    // Printed as the format of the former Housing Bank, but Kookmin Bank issues it today.
    {
      template: "XXXX-SS-XXXXXXX-X",
      kind: "new",
      services: EVERY_SERVICE,
      subjects: [
        { category: "ordinary", codes: ["01"] },
        { category: "savings", codes: ["02"] },
        { category: "free-savings", codes: ["25"] },
        { category: "corporate-free", codes: ["37"] },
        { category: "linked", codes: ["90"] },
      ],
    },
    {
      template: "XXX-SS-XXXX-XX-X",
      kind: "old",
      services: EVERY_SERVICE,
      subjects: [
        { category: "ordinary", codes: ["01"] },
        { category: "savings", codes: ["21"] },
        { category: "free-savings", codes: ["24"] },
        { category: "household-current", codes: ["05"] },
        { category: "current", codes: ["04"] },
        { category: "corporate-free", codes: ["25"] },
        { category: "linked", codes: ["26"] },
      ],
    },
    {
      template: "XXXX-SS-XXXXX-X",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "household-current", codes: ["06"] },
        { category: "current", codes: ["18"] },
      ],
    },
    {
      template: "XXXX-SS-XXXXXXX-X",
      kind: "virtual",
      services: VIRTUAL_COLLECTION_SERVICES,
      subjects: [{ category: "ordinary", codes: ["92"] }],
    },
    {
      template: "XXXXXXXXXXX",
      kind: "lifetime",
      services: REGULAR_ACCOUNT_SERVICES,
      conditions: [{ start: 0, oneOf: ["9"] }],
    },
    {
      template: "XXX-XXXX-XXXX",
      kind: "incoming-only",
      services: cmsServices("directCredit"),
      conditions: [{ start: 0, oneOf: ["0"] }],
    },
    {
      template: "XXX-XXX-XXXX",
      kind: "incoming-only",
      services: cmsServices("directCredit"),
      conditions: [{ start: 0, oneOf: ["0"] }],
    },
  ],
});

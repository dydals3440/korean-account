import { defineInstitution } from "../../define";
import type { AccountPattern } from "../../types";
import {
  DEPOSIT_ONLY_SERVICES,
  REGULAR_ACCOUNT_SERVICES,
  VIRTUAL_COLLECTION_SERVICES,
} from "../service-presets";

const NEW_FORMAT = {
  template: "XSSS-XXXXXXXX-X",
  conditions: [{ start: 0, oneOf: ["9"] }],
} as const satisfies Partial<AccountPattern>;

/** KFTC table p.9. */
export const kfcc = defineInstitution({
  id: "kfcc",
  code: "045",
  aliasCodes: ["046", "085", "086", "087"],
  nameKo: "새마을금고중앙회",
  nameEn: "Korean Federation of Community Credit Cooperatives",
  category: "non-bank",
  aliases: ["새마을금고", "새마을", "MG", "MG새마을금고"],
  userBaseMillions: 17,
  patterns: [
    {
      ...NEW_FORMAT,
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["002~004"] },
        { category: "corporate-free", codes: ["005"] },
      ],
    },
    {
      ...NEW_FORMAT,
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [
        { category: "savings", codes: ["206", "207", "210"] },
        { category: "installment", codes: ["200", "202", "205", "208~209", "212"] },
      ],
    },
    {
      ...NEW_FORMAT,
      kind: "virtual",
      services: VIRTUAL_COLLECTION_SERVICES,
      subjects: [{ category: "ordinary", codes: ["037"], label: "가상계좌" }],
    },
    {
      template: "XXXX-SS-XXXXXX-X",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "ordinary", codes: ["09", "10", "13"] }],
    },
  ],
});

import { defineInstitution } from "../../define";
import type { AccountPattern } from "../../types";
import {
  DEPOSIT_ONLY_SERVICES,
  EVERY_SERVICE,
  REGULAR_ACCOUNT_SERVICES,
  VIRTUAL_DEPOSIT_SERVICES,
} from "../service-presets";

/** 계좌구분 901 marks a virtual account of the former Shinhan Bank instead. */
const VIRTUAL_FOURTEEN_DIGITS = {
  template: "SSS-XXX-XXXXXXX-X",
  kind: "virtual",
  conditions: [{ start: 3, noneOf: ["901"] }],
} as const satisfies Partial<AccountPattern>;

/** KFTC table p.12; the merged formats come from Chohung Bank and the former Shinhan Bank. */
export const shinhan = defineInstitution({
  id: "shinhan",
  code: "088",
  aliasCodes: ["021", "026", "028"],
  nameKo: "신한은행",
  nameEn: "Shinhan Bank",
  category: "bank",
  aliases: ["신한", "조흥은행"],
  userBaseMillions: 24,
  patterns: [
    {
      template: "SSS-XXX-XXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["100~109", "160", "161"] },
        { category: "savings", codes: ["110~139"] },
        { category: "household-current", codes: ["155~159"] },
        { category: "current", codes: ["150~154"] },
        { category: "corporate-free", codes: ["140~149"] },
      ],
    },
    {
      template: "SSS-XXX-XXXXXX",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [
        { category: "trust", codes: ["298"], label: "청년희망펀드 공익신탁" },
        { category: "isa", codes: ["268", "269"] },
      ],
    },
    {
      ...VIRTUAL_FOURTEEN_DIGITS,
      services: VIRTUAL_DEPOSIT_SERVICES,
      subjects: [{ category: "ordinary", codes: ["560", "561"] }],
    },
    {
      ...VIRTUAL_FOURTEEN_DIGITS,
      services: EVERY_SERVICE,
      subjects: [{ category: "ordinary", codes: ["562"] }],
    },
    {
      template: "XXX-SS-XXXXX-X",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["01", "09", "61"] },
        { category: "savings", codes: ["04", "05"] },
        { category: "free-savings", codes: ["06", "08"] },
        { category: "household-current", codes: ["02"] },
        { category: "current", codes: ["07"] },
        { category: "corporate-free", codes: ["03"] },
      ],
    },
    {
      template: "XXX-SS-XXXXXXX-X",
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      subjects: [{ category: "ordinary", codes: ["81"] }],
    },
    {
      template: "XXX-SS-XXXXXXXX",
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      subjects: [{ category: "ordinary", codes: ["82"] }],
    },
    {
      template: "XXX-SS-XXXXX-X",
      kind: "merged-legacy",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["01"] },
        { category: "savings", codes: ["02", "11", "13"] },
        { category: "free-savings", codes: ["12"] },
        { category: "household-current", codes: ["03"] },
        { category: "current", codes: ["04"] },
        { category: "corporate-free", codes: ["05"] },
      ],
    },
    {
      template: "XXX-SS-XXXXX-X",
      kind: "virtual",
      services: EVERY_SERVICE,
      subjects: [{ category: "ordinary", codes: ["99"] }],
    },
    {
      template: "XXX-SSS-XXXXXXX-X",
      kind: "virtual",
      services: EVERY_SERVICE,
      subjects: [{ category: "ordinary", codes: ["901"] }],
    },
  ],
});

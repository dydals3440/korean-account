import { defineInstitution } from "../../define";
import type { SubjectGroup } from "../../types";
import {
  DEPOSIT_ONLY_SERVICES,
  REGULAR_ACCOUNT_SERVICES,
  VIRTUAL_DEPOSIT_SERVICES,
} from "../service-presets";

const DEPOSIT_ONLY_SUBJECTS: readonly SubjectGroup[] = [
  { category: "savings", codes: ["19"], label: "근로자우대저축" },
  { category: "savings", codes: ["20"], label: "비과세가계장기저축" },
  { category: "installment", codes: ["21"], label: "가계우대정기적금" },
  { category: "installment", codes: ["25"], label: "상호부금" },
  { category: "savings", codes: ["27"], label: "평생저축" },
  { category: "savings", codes: ["28"], label: "장기주택마련저축" },
];

/** KFTC table p.7; Daegu Bank until 2024. */
export const imBank = defineInstitution({
  id: "im-bank",
  code: "031",
  nameKo: "iM뱅크",
  nameEn: "iM Bank",
  category: "bank",
  aliases: ["대구은행", "iM뱅크", "iM", "DGB", "iM bank"],
  userBaseMillions: 3,
  patterns: [
    {
      template: "XXX-SS-XXXXXX-XXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["05", "91~94", "96"] },
        { category: "savings", codes: ["06", "07"] },
        { category: "free-savings", codes: ["08"] },
        { category: "household-current", codes: ["02"] },
        { category: "current", codes: ["01"] },
        { category: "corporate-free", codes: ["04"] },
      ],
    },
    {
      template: "XXX-SS-XXXXXX-XXX",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: DEPOSIT_ONLY_SUBJECTS,
    },
    {
      template: "SSS-XXXXXXXXXX-X",
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["937", "938"] },
        { category: "ordinary", codes: ["999"], label: "모임통장용 가상계좌" },
      ],
    },
    {
      template: "SS-XXXXXXXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [{ category: "ordinary", codes: ["91~94", "96"] }],
    },
    {
      template: "SSS-XX-XXXXXX-X",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["505"] },
        { category: "savings", codes: ["508"] },
        { category: "household-current", codes: ["502"] },
        { category: "current", codes: ["501"] },
        { category: "corporate-free", codes: ["504"] },
      ],
    },
    {
      template: "SSS-XX-XXXXXX-X",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: [
        { category: "savings", codes: ["519"], label: "근로자우대저축" },
        { category: "savings", codes: ["520"], label: "비과세가계장기저축" },
        { category: "installment", codes: ["521"], label: "가계우대정기적금" },
        { category: "savings", codes: ["524"], label: "재형저축" },
        { category: "installment", codes: ["525"], label: "상호부금" },
        { category: "savings", codes: ["527"], label: "평생저축" },
        { category: "savings", codes: ["528"], label: "장기주택마련저축" },
      ],
    },
    {
      template: "XXX-SS-XXXXXX-X",
      kind: "old",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["05"] },
        { category: "savings", codes: ["07"] },
        { category: "free-savings", codes: ["08"] },
        { category: "household-current", codes: ["02"] },
        { category: "current", codes: ["01"] },
        { category: "corporate-free", codes: ["04"] },
      ],
    },
    {
      template: "XXX-SS-XXXXXX-X",
      kind: "incoming-only",
      services: DEPOSIT_ONLY_SERVICES,
      subjects: DEPOSIT_ONLY_SUBJECTS,
    },
    { template: "XXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
    { template: "XXXXXXXXXXX", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

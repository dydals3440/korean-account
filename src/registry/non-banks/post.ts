import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES, VIRTUAL_DEPOSIT_SERVICES } from "../service-presets";

/** KFTC table p.11. */
export const post = defineInstitution({
  id: "post",
  code: "071",
  aliasCodes: ["072", "073", "074", "075"],
  nameKo: "우체국",
  nameEn: "Korea Post",
  category: "non-bank",
  aliases: ["우체국", "Korea Post", "EPOST", "지식경제부 우체국"],
  userBaseMillions: 13,
  patterns: [
    {
      template: "XXXXXX-SS-XXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["01", "97"] },
        { category: "treasury", codes: ["03"] },
        { category: "savings", codes: ["02", "52"] },
        { category: "savings", codes: ["05"], label: "듬뿍우대저축예금" },
        { category: "free-savings", codes: ["06"] },
        { category: "other", codes: ["31~33", "40~48", "49", "80~88"] },
      ],
    },
    {
      template: "SSS-XXXXXXXX-X",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["100", "530"] },
        { category: "treasury", codes: ["190"] },
        { category: "savings", codes: ["110", "120"] },
      ],
    },
    {
      template: "X-XXXXXXXXXXX-X",
      kind: "virtual",
      services: VIRTUAL_DEPOSIT_SERVICES,
      conditions: [{ start: 0, oneOf: ["8", "9"] }],
    },
    { template: "XXXXXX-XXXXXX-X", kind: "old", services: REGULAR_ACCOUNT_SERVICES },
  ],
});

import { defineInstitution } from "../../define";
import { REGULAR_ACCOUNT_SERVICES } from "../service-presets";

/** KFTC table p.11. */
export const forest = defineInstitution({
  id: "forest",
  code: "064",
  nameKo: "산림조합중앙회",
  nameEn: "Forestry Cooperatives Central",
  category: "non-bank",
  aliases: ["산림조합", "산림"],
  userBaseMillions: 0.6,
  patterns: [
    {
      template: "XXXXX-SS-XXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["21"] },
        { category: "savings", codes: ["22", "30"] },
        { category: "free-savings", codes: ["27"] },
        { category: "corporate-free", codes: ["32"] },
      ],
    },
    {
      template: "XXX-SS-XXXXXXX",
      kind: "new",
      services: REGULAR_ACCOUNT_SERVICES,
      subjects: [
        { category: "ordinary", codes: ["11"] },
        { category: "savings", codes: ["12", "13"] },
        { category: "free-savings", codes: ["14"] },
        { category: "corporate-free", codes: ["15"] },
      ],
    },
  ],
});

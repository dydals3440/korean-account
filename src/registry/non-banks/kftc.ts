import { defineInstitution } from "../../define";

/** KFTC itself (code table p.22). It issues no accounts, so it is never detected. */
export const kftc = defineInstitution({
  id: "kftc",
  code: "099",
  nameKo: "금융결제원",
  nameEn: "Korea Financial Telecommunications & Clearings Institute",
  category: "clearing",
  aliases: ["금융결제원", "KFTC"],
  patterns: [],
});

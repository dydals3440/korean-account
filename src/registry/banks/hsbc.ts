import { cmsServices, defineInstitution } from "../../define";

/** KFTC table p.10. */
export const hsbc = defineInstitution({
  id: "hsbc",
  code: "054",
  nameKo: "HSBC은행",
  nameEn: "HSBC",
  category: "bank",
  aliases: ["HSBC"],
  userBaseMillions: 0.01,
  patterns: [
    {
      template: "XXX-XXXXX-X-SSS",
      kind: "new",
      services: cmsServices("directDebit", "directCredit"),
      subjects: [
        {
          category: "ordinary",
          codes: ["021~030", "296~297", "711", "712", "783", "784", "900~903", "985~994"],
        },
        {
          category: "savings",
          codes: [
            "066~069",
            "072",
            "073",
            "083",
            "221~223",
            "306~307",
            "407",
            "461~465",
            "702",
            "703",
            "863",
          ],
        },
        { category: "current", codes: ["001~010", "076~079"] },
        { category: "corporate-free", codes: ["086~089"] },
      ],
    },
  ],
});

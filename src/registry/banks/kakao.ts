import { defineInstitution } from "../../define";
import { EVERY_SERVICE } from "../service-presets";

/** KFTC table p.13, which prints no product codes; the two below are public knowledge. */
export const kakao = defineInstitution({
  id: "kakao",
  code: "090",
  nameKo: "카카오뱅크",
  nameEn: "KakaoBank",
  category: "bank",
  aliases: ["카카오", "카카오뱅크", "kakaobank"],
  userBaseMillions: 26.7,
  patterns: [
    {
      template: "SSSS-XX-XXXXXXX",
      kind: "new",
      services: EVERY_SERVICE,
      subjects: [
        { category: "ordinary", codes: ["3333"], label: "입출금통장" },
        { category: "ordinary", codes: ["7979"], label: "모임통장" },
      ],
    },
    { template: "XXXX-XX-XXXXXXX", kind: "new", services: EVERY_SERVICE },
  ],
});

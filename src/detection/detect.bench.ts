import { test } from "vitest";

import { institutions, kb, shinhan, toss } from "../registry";
import { createDetector } from "./create-detector";
import { detect } from "./detect";

const scopedDetector = createDetector([kb, shinhan, toss]);

test("detect benchmark", async ({ bench }) => {
  await bench.compare(
    bench("신한 12자리 (전체 기관)", () => {
      detect("110-123-456789");
    }),
    bench("지역농축협 13자리", () => {
      detect("351-0123-4567-13");
    }),
    bench("맞는 숫자가 없는 14자리", () => {
      detect("99999999999999");
    }),
    bench("입력 중 4자리", () => {
      detect("3333", { partial: true });
    }),
    bench("기관 3곳만 등록", () => {
      scopedDetector.detect("110-123-456789");
    }),
    bench("createDetector (전체 기관)", () => {
      createDetector(institutions);
    }),
  );
});

import { describe, expect, test } from "vitest";

import { detect } from "./detect";
import { detectBest } from "./detect-best";

describe("detectBest", () => {
  test("detect 의 첫 결과를 준다", () => {
    // Given
    const input = "110-123-456789";

    // When
    const best = detectBest(input);

    // Then
    expect(best).toEqual(detect(input)[0]);
  });

  test("옵션을 그대로 적용한다", () => {
    // When
    const best = detectBest("110-123-456789", { exclude: ["shinhan"] });

    // Then
    expect(best?.institution.id).toBe("post");
  });

  test.each(["", "계좌번호", "12"])("맞는 형식이 없는 %j 에는 null 을 준다", (input) => {
    // When
    const best = detectBest(input);

    // Then
    expect(best).toBeNull();
  });
});

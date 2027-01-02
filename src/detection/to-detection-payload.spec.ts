import { describe, expect, test } from "vitest";

import { detectBest } from "./detect-best";
import { toDetectionPayload } from "./to-detection-payload";

describe("toDetectionPayload", () => {
  test("기관을 ID 로 줄이고 나머지 필드는 그대로 옮긴다", () => {
    // Given
    const result = detectBest("110-123-456789");

    // When
    const payload = result && toDetectionPayload(result);

    // Then
    expect(payload).toStrictEqual({
      institutionId: "shinhan",
      kind: "new",
      subject: { code: "110", category: "savings", label: "저축예금" },
      services: {
        virtualAccount: false,
        directDebit: true,
        directCredit: true,
        additionalServices: true,
      },
      formatted: "110-123-456789",
      matchedDigits: 3,
      share: result?.share,
      confidence: "medium",
    });
  });

  test("과목이 없는 결과에는 subject 키도 없다", () => {
    // Given
    const result = detectBest("123456789012", { include: ["kbank"] });

    // When
    const payload = result && toDetectionPayload(result);

    // Then
    expect(payload).not.toHaveProperty("subject");
  });

  test("결과와 객체를 나눠 쓰지 않아 payload 를 고쳐도 다음 탐지가 바뀌지 않는다", () => {
    // Given
    const input = "3333-12-3456789";
    const before = JSON.stringify(detectBest(input));
    const result = detectBest(input);
    const payload = result && toDetectionPayload(result);

    // When
    Object.assign(payload?.subject ?? {}, { label: "바꾼 이름" });
    Object.assign(payload?.services ?? {}, { directDebit: false });

    // Then
    expect(payload?.subject?.label).toBe("바꾼 이름");
    expect(JSON.stringify(detectBest(input))).toBe(before);
  });

  test("JSON 으로 바꿨다 되돌려도 같은 값이다", () => {
    // Given
    const result = detectBest("3333-12-3456789");
    const payload = result && toDetectionPayload(result);

    // When
    const restored: unknown = JSON.parse(JSON.stringify(payload));

    // Then
    expect(restored).toStrictEqual(payload);
  });
});

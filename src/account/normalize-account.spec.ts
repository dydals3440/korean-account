import { describe, expect, test } from "vitest";

import { normalizeAccount } from "./normalize-account";

describe("normalizeAccount", () => {
  test.each([
    ["110-123-456789", "110123456789"],
    ["110 123 456789", "110123456789"],
    ["110.123/456_789", "110123456789"],
    ["신한 110-123-456789 홍길동", "110123456789"],
    ["💰110-123", "110123"],
    ["０１２-３４５", "012345"],
    ["001-02-000003", "00102000003"],
  ])("%j 에서 숫자만 남긴다", (input, expected) => {
    // When
    const digits = normalizeAccount(input);

    // Then
    expect(digits).toBe(expected);
  });

  test.each(["", "   ", "---", "계좌번호"])("숫자가 없는 %j 는 빈 문자열이 된다", (input) => {
    // When
    const digits = normalizeAccount(input);

    // Then
    expect(digits).toBe("");
  });

  test.each([null, undefined, 110123456789, {}, ["110"]])(
    "타입 검사를 거치지 않은 %j 는 빈 문자열이 된다",
    (input) => {
      // When
      const digits = normalizeAccount(input as unknown as string);

      // Then
      expect(digits).toBe("");
    },
  );

  test("이미 정리된 숫자는 그대로 둔다", () => {
    // Given
    const digits = normalizeAccount("110-123-456789");

    // When
    const again = normalizeAccount(digits);

    // Then
    expect(again).toBe(digits);
  });
});

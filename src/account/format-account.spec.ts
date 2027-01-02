import { describe, expect, test } from "vitest";

import { formatAccount } from "./format-account";

describe("formatAccount", () => {
  test.each([
    ["110123456789", "XXX-XXX-XXXXXX", "110-123-456789"],
    ["3333123456789", "XXXX-XX-XXXXXXX", "3333-12-3456789"],
    ["12345678", "XXXXXXXX", "12345678"],
  ])("%s 를 %s 모양으로 묶는다", (input, template, expected) => {
    // When
    const formatted = formatAccount(input, template);

    // Then
    expect(formatted).toBe(expected);
  });

  test.each([
    ["1", "1"],
    ["110", "110"],
    ["1101", "110-1"],
    ["110123", "110-123"],
    ["1101234", "110-123-4"],
  ])("입력 중인 %s 는 %s 로 묶고 끝에 하이픈을 남기지 않는다", (input, expected) => {
    // When
    const formatted = formatAccount(input, "XXX-XXX-XXXXXX");

    // Then
    expect(formatted).toBe(expected);
  });

  test.each(["110-123-456789", "110 123 456 789", "１１０１２３４５６７８９"])(
    "%j 처럼 구분자나 전각 숫자가 섞여도 같은 결과를 준다",
    (input) => {
      // When
      const formatted = formatAccount(input, "XXX-XXX-XXXXXX");

      // Then
      expect(formatted).toBe("110-123-456789");
    },
  );

  test("템플릿보다 긴 숫자는 묶지 않고 뒤에 붙인다", () => {
    // When
    const formatted = formatAccount("11012345678901", "XXX-XXX-XXXXXX");

    // Then
    expect(formatted).toBe("110-123-45678901");
  });

  test("기관 패턴의 템플릿에 있는 과목 자리(S)도 한 자리로 센다", () => {
    // When
    const formatted = formatAccount("110123456789", "SSS-XXX-XXXXXX");

    // Then
    expect(formatted).toBe("110-123-456789");
  });

  test.each(["", "---", "계좌번호"])("숫자가 없는 %j 는 빈 문자열이 된다", (input) => {
    // When
    const formatted = formatAccount(input, "XXX-XXX-XXXXXX");

    // Then
    expect(formatted).toBe("");
  });
});

import { describe, expect, test } from "vitest";

import type { InstitutionId } from "../registry";
import type { AccountKind, SubjectCategory } from "../types";
import { detect } from "./detect";

// Made-up numbers: only the digits that the KFTC table fixes are filled in, the rest are zeros.

describe("detect: 농협은행과 지역농축협", () => {
  test.each<[string, InstitutionId, string]>([
    ["301-0000-0000-01", "nh", "13자리, 계좌구분 1"],
    ["302-0000-0000-02", "nh", "13자리, 계좌구분 2"],
    ["351-0000-0000-03", "nh-coop", "13자리, 계좌구분 3"],
    ["352-0000-0000-04", "nh-coop", "13자리, 계좌구분 4"],
    ["356-0000-0000-05", "nh-coop", "13자리, 계좌구분 5"],
    ["000000-51-00000-0", "nh-coop", "구계좌"],
    ["790-0000-0000-00-0", "nh", "신가상계좌"],
    ["792-0000-0000-00-0", "nh-coop", "신가상계좌"],
  ])("%s 는 %s 로 확정한다 (%s)", (input, expected) => {
    // When
    const [best] = detect(input);

    // Then
    expect([best?.institution.id, best?.confidence]).toEqual([expected, "high"]);
  });

  test("두 기관이 함께 쓰는 과목 028 은 마지막 자리인 계좌구분으로 나눈다", () => {
    // When
    const ids = ["028-0000-0000-01", "028-0000-0000-03"].map(
      (input) => detect(input)[0]?.institution.id,
    );

    // Then
    expect(ids).toEqual(["nh", "nh-coop"]);
  });

  test.each([
    ["301-0000-0000-03", "과목은 농협은행, 계좌구분은 지역농축협"],
    ["351-0000-0000-01", "과목은 지역농축협, 계좌구분은 농협은행"],
  ])("과목과 계좌구분이 어긋난 %s 는 어느 쪽으로도 보지 않는다 (%s)", (input) => {
    // When
    const plausible = detect(input, { include: ["nh", "nh-coop"] }).filter(
      (result) => result.confidence !== "low",
    );

    // Then
    expect(plausible).toEqual([]);
  });
});

describe("detect: 기관별 대표 번호", () => {
  test.each<[string, InstitutionId, AccountKind, SubjectCategory | null]>([
    ["013-0000000-0-000", "kdb", "new", "ordinary"],
    ["000-000000-01-00-0", "ibk", "new", "ordinary"],
    ["0000-01-0000000-0", "kb", "new", "ordinary"],
    ["0000-92-0000000-0", "kb", "virtual", "ordinary"],
    ["900-0000-0000", "kb", "lifetime", null],
    ["000-93-000000", "suhyup-coop", "old", null],
    ["1002-000-000000", "woori", "new", "savings"],
    ["000-16-000000000", "sc", "virtual", "ordinary"],
    ["000-00000-25-0-00", "citi", "new", "ordinary"],
    ["937-0000000000-0", "im-bank", "virtual", "ordinary"],
    ["101-0000-0000-00", "busan", "new", "ordinary"],
    ["0-107-000000000", "gwangju", "new", "ordinary"],
    ["770-000000000", "jeju", "new", "savings"],
    ["0-013-00-0000000", "jeonbuk", "new", "ordinary"],
    ["207-000000000-0", "gyeongnam", "new", "ordinary"],
    ["000-900000-00005", "hana", "new", "ordinary"],
    ["000-900000-00037", "hana", "virtual", "other"],
    ["611-000000-000", "hana", "merged-legacy", "ordinary"],
    ["110-000-000000", "shinhan", "new", "savings"],
    ["560-000-0000000-0", "shinhan", "virtual", "ordinary"],
    ["3333-00-0000000", "kakao", "new", "ordinary"],
    ["7979-00-0000000", "kakao", "new", "ordinary"],
    ["1950-0000-0000", "toss", "virtual", null],
    ["9002-00000000-0", "kfcc", "new", "ordinary"],
    ["9037-00000000-0", "kfcc", "virtual", "ordinary"],
    ["910-000-00000-0", "shinhyup", "virtual", "ordinary"],
    ["000-09-13-000000-0", "savings-bank", "new", "ordinary"],
    ["000000-01-000000", "post", "new", "ordinary"],
    ["1000-0000-55", "kiwoom", "incoming-only", "isa"],
  ])("%s 의 1순위는 %s (%s, %s)", (input, id, kind, category) => {
    // When
    const [best] = detect(input);

    // Then
    expect([best?.institution.id, best?.kind, best?.subject?.category ?? null]).toEqual([
      id,
      kind,
      category,
    ]);
  });

  test("같은 숫자를 쓰는 기관이 여럿이면 어느 하나를 high 로 단정하지 않는다", () => {
    // When
    const results = detect("110-123-456789", { limit: 3 });

    // Then
    expect(results.map((result) => [result.institution.nameKo, result.confidence])).toEqual([
      ["신한은행", "medium"],
      ["우체국", "medium"],
      ["신협중앙회", "low"],
    ]);
  });
});

describe("detect: 출금이체 가능 여부", () => {
  test.each([
    ["302-0000-0000-01", true, "농협은행 저축예금"],
    ["304-0000-0000-01", false, "농협은행 적금, 입금만 가능"],
    ["000-900000-00060", false, "하나은행 ISA"],
    ["269-000-000000", false, "신한은행 ISA"],
    ["9206-00000000-0", false, "새마을금고 저축, 입금만 가능"],
    ["3333-00-0000000", true, "카카오뱅크 입출금통장"],
  ])("%s → %s (%s)", (input, expected) => {
    // When
    const [best] = detect(input);

    // Then
    expect(best?.services.directDebit).toBe(expected);
  });
});

describe("detect: 입력", () => {
  test.each(["", "   ", "---", "계좌번호", "1", "123456789012345678901"])(
    "맞는 형식이 없는 %j 에는 빈 배열을 준다",
    (input) => {
      // When
      const results = detect(input);

      // Then
      expect(results).toEqual([]);
    },
  );

  test("하이픈·공백·전각 숫자는 결과를 바꾸지 않는다", () => {
    // Given
    const expected = detect("110123456789");

    // When
    const results = ["110-123-456789", " 110 123 456789 ", "１１０-１２３-４５６７８９"].map(
      (input) => detect(input),
    );

    // Then
    expect(results).toEqual([expected, expected, expected]);
  });

  test("입력 중에는 앞자리만으로 후보를 좁힌다", () => {
    // When
    const first = ["3333", "351", "110"].map(
      (input) => detect(input, { partial: true })[0]?.institution.id,
    );

    // Then
    expect(first).toEqual(["kakao", "nh-coop", "shinhan"]);
  });
});

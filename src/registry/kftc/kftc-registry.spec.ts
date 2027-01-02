import { describe, expect, test } from "vitest";

import { type CodeSpan, compilePattern } from "../../detection/_internal/compile-pattern";
import type { AccountPattern } from "../../types";
import { institutions } from "../institutions";
import { readRow } from "./kftc-reading.fixtures";
import { kftcParticipants, kftcRows } from "./kftc-table.fixtures";

/** What the registry adds to the table, and where each line comes from. */
const ADDITIONS = [
  // 변경이력 p.21 "2021. 12.27 케이프투자증권 중개형 ISA계좌(24) 추가"
  "cape-inv XXX-SS-XXXXXX ×○○○ 24 isa 중개형 ISA",
  // https://www.dailian.co.kr/news/view/1360170 "앞자리가 3333으로 시작된다면 이는 수시입출금식 통장"
  "kakao SSSS-XX-XXXXXXX ○○○○ 3333 ordinary 입출금통장",
  // https://jab-guyver.co.kr/3304
  "kakao SSSS-XX-XXXXXXX ○○○○ 7979 ordinary 모임통장",
  // 변경이력 p.21 "2023. 01.26 한국포스증권 신규 상품계좌(통합매매계좌 11) 추가"
  "woori-inv XXX-SS-XXXXXX ×○○○ 11 other 통합매매계좌",
];

/** One line per subject code: format, fixed digits, services, code, category and name. */
function toFacts(institutionId: string, pattern: Omit<AccountPattern, "kind">): readonly string[] {
  const compiled = compilePattern({ ...pattern, kind: "new" });
  const describeSpan = (span: CodeSpan, sign: string): string =>
    `[${span.start}]${sign}${[...span.codes].toSorted().join(",")}`;

  const format = [
    institutionId,
    compiled.template,
    ...compiled.required.map((span) => describeSpan(span, "=")),
    ...compiled.excluded.map((span) => describeSpan(span, "≠")),
    Object.values(compiled.services)
      .map((isAvailable) => (isAvailable ? "○" : "×"))
      .join(""),
  ].join(" ");
  return compiled.subjectSpan === null
    ? [format]
    : [...compiled.subjectByCode.values()].map(
        ({ code, category, label }) => `${format} ${code} ${category} ${label}`,
      );
}

const toSortedSet = (facts: readonly string[]): readonly string[] => [...new Set(facts)].toSorted();

describe("등록 데이터와 금융결제원 표", () => {
  test("형식·고정 숫자·과목 코드·서비스가 과목 코드 하나까지 서로 같다", () => {
    // Given
    const printed = kftcRows
      .flatMap((row) => readRow(row))
      .flatMap(({ institutionId, pattern }) => toFacts(institutionId, pattern));

    // When
    const registered = institutions.flatMap(({ id, patterns }) =>
      patterns.flatMap((pattern) => toFacts(id, pattern)),
    );

    // Then
    expect(toSortedSet(registered)).toEqual(toSortedSet([...printed, ...ADDITIONS]));
  });

  test("기관의 대표코드와 나머지 코드가 참가기관 코드표와 같다", () => {
    // Given
    const byCode = (a: readonly string[], b: readonly string[]): number =>
      String(a[0]).localeCompare(String(b[0]));
    const printed = kftcParticipants.map(({ code, codes }) => [
      code,
      ...codes.filter((other) => other !== code).toSorted(),
    ]);

    // When
    const registered = institutions.map(({ code, aliasCodes = [] }) => [
      code,
      ...aliasCodes.toSorted(),
    ]);

    // Then
    expect(registered.toSorted(byCode)).toEqual(printed.toSorted(byCode));
  });
});

describe("표에 인쇄되지 않은 계좌 종류(kind)", () => {
  const formats = institutions.flatMap(({ id, patterns }) =>
    patterns.map((pattern) => ({ name: `${id} ${pattern.template}`, ...pattern })),
  );

  test("가상계좌는 가상계좌 발급이 가능한 형식이고, 입금전용은 출금이체가 안 되는 형식이다", () => {
    // When
    const contradictions = formats
      .filter(
        ({ kind, services }) =>
          (kind === "virtual" && !services.virtualAccount) ||
          (kind === "incoming-only" && services.directDebit),
      )
      .map(({ name }) => name);

    // Then
    expect(contradictions).toEqual([]);
  });

  test("같은 기관·형식·과목 코드를 두 번 선언하지 않는다 (신한은행의 합병 전 두 형식 제외)", () => {
    // Given
    const declared = institutions.flatMap(({ id, patterns }) =>
      patterns.flatMap((pattern) =>
        [...compilePattern(pattern).subjectByCode.keys()].map(
          (code) => `${id} ${pattern.template} ${JSON.stringify(pattern.conditions ?? [])} ${code}`,
        ),
      ),
    );

    // When
    const repeated = declared.filter((key, index) => declared.indexOf(key) !== index);

    // Then — 조흥은행과 옛 신한은행은 같은 11자리 형식에 다른 과목 코드를 썼다.
    expect(repeated).toEqual(
      ["01", "02", "03", "04", "05"].map((code) => `shinhan XXX-SS-XXXXX-X [] ${code}`),
    );
  });
});

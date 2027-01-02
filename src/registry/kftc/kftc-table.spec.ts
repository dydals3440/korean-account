import { describe, expect, test } from "vitest";

import {
  KFTC_CODE_COLUMNS,
  kftcParticipants,
  kftcRows,
  printedCodes,
  printedGroups,
} from "./kftc-table.fixtures";

/** Printed rows on pages 1–19; two separate readings of the page images agree on them. */
const ROWS_PER_PAGE = [12, 5, 4, 9, 8, 5, 12, 9, 11, 6, 7, 10, 8, 5, 21, 11, 16, 12, 6];

/** The print itself is wrong here: p.15 draws 13 boxes for 14 digits, p.16 one box for two. */
const MISPRINTED_BOXES = ["미래에셋증권 14자리 13", "교보증권 (261) 11자리 4-4-1-1"];

describe("금융결제원 계좌번호 표 전사본", () => {
  test("1~19쪽의 모든 행을 인쇄 순서대로 담는다", () => {
    // Given
    const pages = kftcRows.map((row) => row.page);

    // When
    const rowsPerPage = ROWS_PER_PAGE.map(
      (_, index) => pages.filter((page) => page === index + 1).length,
    );

    // Then
    expect(rowsPerPage).toEqual(ROWS_PER_PAGE);
    expect(pages).toEqual(pages.toSorted((a, b) => a - b));
  });

  test("상자 수의 합은 계좌자리수와 같다 (원문 인쇄 오류 2행 제외)", () => {
    // When
    const mismatches = kftcRows
      .filter((row) => printedGroups(row).reduce((sum, size) => sum + size, 0) !== row.digits)
      .map((row) => `${row.name} ${row.digits}자리 ${row.boxes}`);

    // Then
    expect(mismatches).toEqual(MISPRINTED_BOXES);
  });

  test("서비스 네 칸은 ○ 또는 × 로 시작하고, 과목 칸은 인쇄된 열 이름만 쓴다", () => {
    // Given
    const columns = new Set<string>([...KFTC_CODE_COLUMNS, "*"]);

    // When
    const malformed = kftcRows.filter(
      (row) =>
        row.services.length !== 4 ||
        !row.services.every((cell) => /^[○×]/.test(cell)) ||
        !Object.keys(row.codes).every((column) => columns.has(column)),
    );

    // Then
    expect(malformed).toEqual([]);
  });
});

describe("금융결제원 참가기관 코드표 전사본", () => {
  test("기관 56곳의 코드 100개가 서로 겹치지 않고, 대표코드는 자기 코드 목록에 있다", () => {
    // When
    const codes = kftcParticipants.flatMap((participant) => participant.codes);

    // Then
    expect(kftcParticipants).toHaveLength(56);
    expect(codes).toHaveLength(100);
    expect(new Set(codes).size).toBe(100);
    expect(kftcParticipants.filter(({ code, codes: own }) => !own.includes(code))).toEqual([]);
  });

  test("계좌번호 표의 기관과 코드표의 기관이 같다 (계좌가 없는 금융결제원 제외)", () => {
    // Given
    const nameOf = (code: string): string | undefined =>
      kftcParticipants.find((participant) => participant.codes.includes(code))?.name;

    // When
    const inTable = new Set(kftcRows.flatMap((row) => printedCodes(row)).map(nameOf));

    // Then
    expect([...inTable].toSorted()).toEqual(
      kftcParticipants
        .map((participant) => participant.name)
        .filter((name) => name !== "금융결제원")
        .toSorted(),
    );
  });
});

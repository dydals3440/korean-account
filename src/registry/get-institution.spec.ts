import { describe, expect, test } from "vitest";

import { getInstitution } from "./get-institution";
import { institutions } from "./institutions";

describe("getInstitution", () => {
  test.each(institutions)("$id 를 ID 와 대표코드로 찾는다", (institution) => {
    // Given
    const { id, code } = institution;

    // When
    const found = [getInstitution(id), getInstitution(code)];

    // Then
    expect(found).toEqual([institution, institution]);
  });

  test.each([
    ["021", "shinhan", "조흥은행"],
    ["053", "citi", "옛 씨티은행"],
    ["005", "hana", "외환은행"],
    ["230", "mirae-asset", "미래에셋대우"],
  ])("합병된 기관의 코드 %s 로 %s 를 찾는다 (%s)", (code, id) => {
    // When
    const institution = getInstitution(code);

    // Then
    expect(institution?.id).toBe(id);
  });

  test.each(["", "000", "88", "SHINHAN", "신한은행"])("모르는 값 %j 에는 null 을 준다", (value) => {
    // When
    const institution = getInstitution(value);

    // Then
    expect(institution).toBeNull();
  });
});

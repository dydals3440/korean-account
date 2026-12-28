import { describe, expect, test } from "vitest";

import type { Institution } from "../../types";
import { patternTemplate } from "../define/pattern-template";
import { DEFAULT_WEIGHTS, scoreInstitution } from "./score";

function makeInstitution(patterns: Institution["patterns"]): Institution {
  return {
    id: "test",
    code: "999",
    nameKo: "테스트",
    nameEn: "Test",
    category: "bank",
    aliases: [],
    patterns,
  };
}

const weights = DEFAULT_WEIGHTS;

/** Identifier/subject length bonus on an exact-length match — `len - 1`. */
function lengthBonus(len: number): number {
  return Math.max(0, len - 1);
}

describe("scoreInstitution", () => {
  test("여러 자리 고정값은 입력한 부분만 비교하고 식별자 점수를 올리지 않는다", () => {
    const institution = makeInstitution([
      {
        template: patternTemplate("XXX-XXX"),
        kind: "new",
        requiredPrefix: "123",
        identifierPosition: { start: 0, length: 1 },
        identifiers: ["1"],
      },
    ]);

    const matching = scoreInstitution("12", institution, []);
    const conflicting = scoreInstitution("13", institution, []);

    expect(matching.score).toBe(Math.floor(weights.identifierMatch / 2));
    expect(conflicting.matchedPattern).toBeNull();
  });

  describe("빈 입력 / 빈 패턴", () => {
    test("빈 digits면 0점과 매칭 없음을 반환한다", () => {
      // Given
      const institution = makeInstitution([
        { template: patternTemplate("XXX-XXX-XXXXXX"), kind: "old" },
      ]);

      // When
      const result = scoreInstitution("", institution, []);

      // Then
      expect(result.score).toBe(0);
      expect(result.matchedPattern).toBeNull();
      expect(result.hasEvidence).toBe(false);
    });

    test("institution.patterns 가 비어 있으면 0점", () => {
      // Given
      const institution = makeInstitution([]);

      // When
      const result = scoreInstitution("110436387740", institution, []);

      // Then
      expect(result.score).toBe(0);
      expect(result.matchedPattern).toBeNull();
    });
  });

  describe("길이 매칭", () => {
    test("자릿수가 정확히 일치하면 lengthExact 가중치를 부여한다 (old 패턴)", () => {
      // Given
      const digits = "123456789012";
      const institution = makeInstitution([
        { template: patternTemplate("XXX-XXX-XXXXXX"), kind: "old" },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then
      expect(result.score).toBe(weights.lengthExact);
    });

    test("자릿수 정확 — kind=new 도 동일 점수 (kindNewBonus 기본 0)", () => {
      // Given
      const digits = "123456789012";
      const institution = makeInstitution([
        { template: patternTemplate("XXX-XXX-XXXXXX"), kind: "new" },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then
      expect(result.score).toBe(weights.lengthExact + weights.kindNewBonus);
    });

    test("자릿수가 -1이면 lengthNear 가중치만 부여한다", () => {
      // Given
      const digits = "12345678901";
      const institution = makeInstitution([
        { template: patternTemplate("XXX-XXX-XXXXXX"), kind: "old" },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then
      expect(result.score).toBe(weights.lengthNear);
    });

    test("자릿수가 +1이면 lengthNear 가중치만 부여한다", () => {
      // Given
      const digits = "1234567890123";
      const institution = makeInstitution([
        { template: patternTemplate("XXX-XXX-XXXXXX"), kind: "old" },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then
      expect(result.score).toBe(weights.lengthNear);
    });

    test("자릿수 차이가 2 이상이면 0점", () => {
      // Given
      const institution = makeInstitution([
        { template: patternTemplate("XXX-XXX-XXXXXX"), kind: "old" },
      ]);

      // When
      const tooShort = scoreInstitution("1234567890", institution, []);
      const tooLong = scoreInstitution("12345678901234", institution, []);

      // Then
      expect(tooShort.score).toBe(0);
      expect(tooLong.score).toBe(0);
    });
  });

  describe("identifier 매칭", () => {
    test("prefix 식별 매칭 시 identifierMatch 가중치 가산", () => {
      // Given
      const digits = "110436387740";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXX-XXX-XXXXXX"),
          kind: "old",
          identifierPosition: { start: 0, length: 3 },
          identifiers: ["110"],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then — 3-digit identifier → bonus +2
      expect(result.score).toBe(weights.lengthExact + weights.identifierMatch + lengthBonus(3));
    });

    test("중간 식별 매칭 — KB 14자리 과목 위치", () => {
      // Given
      const digits = "12345604789012";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXXXXX-XX-XXXXXX"),
          kind: "new",
          identifierPosition: { start: 6, length: 2 },
          identifiers: ["04"],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then — 2-digit identifier → bonus +1
      expect(result.score).toBe(weights.lengthExact + weights.identifierMatch + lengthBonus(2));
    });

    test("identifierRange 범위 안이면 매칭으로 인정한다", () => {
      // Given
      const digits = "550436387740";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXX-XXX-XXXXXX"),
          kind: "old",
          identifierPosition: { start: 0, length: 3 },
          identifierRange: { from: 500, to: 599 },
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then — 3-digit identifierRange → bonus +2
      expect(result.score).toBe(weights.lengthExact + weights.identifierMatch + lengthBonus(3));
    });

    test("identifier 부분 입력은 절반 점수만 부여한다", () => {
      // Given
      const digits = "110";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXX-XXX-XXXXXX"),
          kind: "new",
          identifierPosition: { start: 0, length: 3 },
          identifiers: ["110"],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then — partial input: half the base score + half the length bonus (3 digits = 2)
      expect(result.score).toBe(
        Math.floor(weights.identifierMatch / 2) + Math.floor(lengthBonus(3) / 2),
      );
    });
  });

  describe("subject 매칭", () => {
    test("subject 코드 일치 시 subjectMatch 가중치 가산", () => {
      // Given
      const digits = "12345604789012";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXXXXX-XX-XXXXXX"),
          kind: "new",
          subjectPosition: { start: 6, length: 2 },
          subjects: [{ code: "04", category: "free-savings" }],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then — 2-digit subject → bonus +1
      expect(result.subject?.code).toBe("04");
      expect(result.score).toBe(weights.lengthExact + weights.subjectMatch + lengthBonus(2));
    });

    test("subject 코드 불일치 시 subject는 null, 가산 없음", () => {
      // Given
      const digits = "12345699789012";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXXXXX-XX-XXXXXX"),
          kind: "old",
          subjectPosition: { start: 6, length: 2 },
          subjects: [{ code: "04", category: "free-savings" }],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then
      expect(result.subject).toBeNull();
      expect(result.score).toBe(weights.lengthExact);
    });

    test("subject 부분 입력은 절반 점수만 부여한다", () => {
      // Given — digits just reach the end of subjectPosition (8), shorter than the 14d template
      const digits = "12345604";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXXXXX-XX-XXXXXX"),
          kind: "new",
          subjectPosition: { start: 6, length: 2 },
          subjects: [{ code: "04", category: "free-savings" }],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then — partial input: half the base score + half the length bonus (2 digits = 1)
      expect(result.subject?.code).toBe("04");
      expect(result.score).toBe(
        Math.floor(weights.subjectMatch / 2) + Math.floor(lengthBonus(2) / 2),
      );
    });
  });

  describe("양방향 길이 가드 (회귀 가드)", () => {
    test("입력이 템플릿보다 훨씬 길면 우연한 identifier 일치를 무시한다", () => {
      // Given — 14d input against an 11d template
      const digits = "97202762901013";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXX-XX-XXXXXX"),
          kind: "old",
          identifierPosition: { start: 3, length: 2 },
          identifiers: ["02"],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then
      expect(result.score).toBe(0);
    });

    test("입력이 템플릿보다 훨씬 짧아도 identifier 영역을 지나면 절반 매칭", () => {
      // Given
      const digits = "110";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXX-XXX-XXXXXX"),
          kind: "new",
          identifierPosition: { start: 0, length: 3 },
          identifiers: ["110"],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then — partial input: half the base score + half the length bonus (3 digits = 2)
      expect(result.score).toBe(
        Math.floor(weights.identifierMatch / 2) + Math.floor(lengthBonus(3) / 2),
      );
    });
  });

  describe("additionalRules", () => {
    test("통과한 룰 1개당 additionalRule 가중치 가산", () => {
      // Given
      const digits = "110436387740";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXX-XXX-XXXXXX"),
          kind: "old",
          additionalRules: [
            (d) => d.startsWith("1"),
            (d) => d.length === 12,
            (d) => d.endsWith("0"),
          ],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then
      expect(result.score).toBe(weights.lengthExact + 3 * weights.additionalRule);
    });

    test("자릿수가 일치하는 입력에 대해 가드가 실패하면 패턴이 매칭되지 않는다", () => {
      // Given — additionalRules carry PDF/real-world domain constraints as match
      // conditions. The guard applies down to length-matching partial input,
      // removing unfit patterns; only on pass does each rule also add its bonus.
      const digits = "110436387740";
      const institution = makeInstitution([
        {
          template: patternTemplate("XXX-XXX-XXXXXX"),
          kind: "old",
          additionalRules: [(d) => d.startsWith("999")],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then
      expect(result.score).toBe(0);
    });

    test("자릿수가 한참 짧은 부분 입력에는 가드를 면제 — 사용자가 입력 중인 경우 보호", () => {
      // Given — the guard applies within ±1 digit. Shorter input lacks the
      // information to evaluate it, so it is exempt — but exemption also skips
      // the pass bonus (prevents score inflation).
      const digits = "11"; // 10 digits shorter than the expected 12
      const institution = makeInstitution([
        {
          template: patternTemplate("XXX-XXX-XXXXXX"),
          kind: "old",
          additionalRules: [(d) => d.startsWith("999")],
        },
      ]);

      // When
      const result = scoreInstitution(digits, institution, []);

      // Then — not even length-near, so every bonus is skipped: score 0.
      expect(result.score).toBe(0);
    });
  });

  describe("globalRules", () => {
    test("패턴 점수가 0보다 클 때만 globalRule이 가산된다", () => {
      // Given
      const institution = makeInstitution([
        {
          template: patternTemplate("XXX-XXX-XXXXXX"),
          kind: "old",
          identifierPosition: { start: 0, length: 3 },
          identifiers: ["110"],
        },
      ]);

      // When
      const noMatch = scoreInstitution("999999999", institution, [() => true]);
      const matched = scoreInstitution("110436387740", institution, [() => true, () => true]);

      // Then — includes the 3-digit identifier bonus +2
      expect(noMatch.score).toBe(0);
      expect(matched.score).toBe(
        weights.lengthExact + weights.identifierMatch + lengthBonus(3) + 2 * weights.globalRule,
      );
    });
  });

  describe("kindNewBonus override", () => {
    test("kindNewBonus 가중치를 override 하면 kind=new 패턴에만 가산된다", () => {
      // Given
      const digits = "123456789012";
      const newInstitution = makeInstitution([
        { template: patternTemplate("XXX-XXX-XXXXXX"), kind: "new" },
      ]);
      const oldInstitution = makeInstitution([
        { template: patternTemplate("XXX-XXX-XXXXXX"), kind: "old" },
      ]);
      const boostedWeights = { ...weights, kindNewBonus: 2 };

      // When
      const newResult = scoreInstitution(digits, newInstitution, [], boostedWeights);
      const oldResult = scoreInstitution(digits, oldInstitution, [], boostedWeights);

      // Then
      expect(newResult.score).toBe(weights.lengthExact + 2);
      expect(oldResult.score).toBe(weights.lengthExact);
    });
  });
});

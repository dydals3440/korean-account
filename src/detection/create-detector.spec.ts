import { describe, expect, test } from "vitest";

import { cmsServices, defineInstitution } from "../define";
import { kb, shinhan, toss } from "../registry";
import type { AccountPattern, Institution } from "../types";
import { createDetector } from "./create-detector";

const SERVICES = cmsServices("directDebit", "directCredit");

/** An institution with a million users; without patterns it has one plain nine-digit format. */
function makeBank(id: string, ...patterns: Partial<AccountPattern>[]): Institution {
  return {
    id,
    code: "999",
    nameKo: id,
    category: "bank",
    aliases: [],
    patterns: (patterns.length === 0 ? [{}] : patterns).map((pattern) => ({
      template: "XXX-XXXXXX",
      kind: "new",
      services: SERVICES,
      ...pattern,
    })),
  };
}

const startsWith = (...oneOf: string[]): Partial<AccountPattern> => ({
  conditions: [{ start: 0, oneOf }],
});

describe("createDetector: 형식에 맞는 기관 찾기", () => {
  test("길이가 같은 형식만 후보가 된다", () => {
    // Given
    const detector = createDetector([
      makeBank("nine", { template: "XXX-XXXXXX" }),
      makeBank("ten", { template: "XXX-XXX-XXXX" }),
    ]);

    // When
    const ids = ["123456789", "1234567890", "12345678"].map((input) =>
      detector.detect(input).map((result) => result.institution.id),
    );

    // Then
    expect(ids).toEqual([["nine"], ["ten"], []]);
  });

  test("oneOf 는 적힌 숫자가 아니면 후보에서 빼고, 맞으면 일치한 자리로 센다", () => {
    // Given
    const detector = createDetector([makeBank("bank", startsWith("17", "19"))]);

    // When
    const results = ["171234567", "191234567", "181234567"].map((input) =>
      detector.detectBest(input),
    );

    // Then
    expect(results.map((result) => result?.matchedDigits ?? null)).toEqual([2, 2, null]);
  });

  test("조건이나 과목이 겹쳐도 같은 자리는 한 번만 센다", () => {
    // Given
    const detector = createDetector([
      makeBank("bank", {
        template: "SSX-XXXXXX",
        conditions: [
          { start: 0, oneOf: ["1"] },
          { start: 0, oneOf: ["123", "129"] },
        ],
        subjects: [{ category: "ordinary", codes: ["12"] }],
      }),
    ]);

    // When
    const result = detector.detectBest("123456789");

    // Then
    expect(result?.matchedDigits).toBe(3);
  });

  test("noneOf 는 적힌 숫자를 후보에서 빼기만 하고 일치한 자리로 세지 않는다", () => {
    // Given
    const detector = createDetector([
      makeBank("bank", { conditions: [{ start: 3, noneOf: ["00", "90~99"] }] }),
    ]);

    // When
    const results = ["123451234", "123001234", "123951234"].map((input) =>
      detector.detectBest(input),
    );

    // Then
    expect(results.map((result) => result?.matchedDigits ?? null)).toEqual([0, null, null]);
  });

  test("S 자리의 과목 코드를 찾아 이름과 함께 준다", () => {
    // Given
    const detector = createDetector([
      makeBank("bank", {
        template: "XXX-SS-XXXX",
        subjects: [
          { category: "savings", codes: ["10~12"] },
          { category: "isa", codes: ["24"], label: "중개형 ISA" },
        ],
      }),
    ]);

    // When
    const subjects = ["123111234", "123241234", "123991234"].map(
      (input) => detector.detectBest(input)?.subject,
    );

    // Then
    expect(subjects).toEqual([
      { code: "11", category: "savings", label: "저축예금" },
      { code: "24", category: "isa", label: "중개형 ISA" },
      undefined,
    ]);
  });

  test("한 기관은 가장 잘 맞는 형식 하나로만 나온다", () => {
    // Given
    const detector = createDetector([
      makeBank("bank", { kind: "old" }, { ...startsWith("12"), kind: "virtual" }),
    ]);

    // When
    const kinds = ["123456789", "993456789"].map((input) =>
      detector.detect(input).map((result) => result.kind),
    );

    // Then
    expect(kinds).toEqual([["virtual"], ["old"]]);
  });

  test("결과에는 형식의 서비스와 템플릿대로 묶은 번호가 담긴다", () => {
    // Given
    const detector = createDetector([makeBank("bank", { template: "XX-XXXXXXX" })]);

    // When
    const result = detector.detectBest("12 345 6789");

    // Then
    expect(result).toMatchObject({ formatted: "12-3456789", services: SERVICES });
  });
});

describe("createDetector: 순위와 비중", () => {
  test("한 자리가 더 맞으면 이용자가 열 배 많은 것과 같다", () => {
    // Given
    const detector = createDetector([
      { ...makeBank("popular", startsWith("1")), userBaseMillions: 10 },
      { ...makeBank("specific", startsWith("12")), userBaseMillions: 1 },
    ]);

    // When
    const shares = detector.detect("123456789").map((result) => result.share);

    // Then
    expect(shares).toEqual([0.5, 0.5]);
  });

  test("비중의 합은 1이고, 이용자 수를 적지 않은 기관은 100만 명으로 본다", () => {
    // Given
    const detector = createDetector([
      { ...makeBank("big"), userBaseMillions: 3 },
      makeBank("unknown"),
    ]);

    // When
    const shares = detector
      .detect("123456789")
      .map(({ institution, share }) => [institution.id, share]);

    // Then
    expect(shares).toEqual([
      ["big", 0.75],
      ["unknown", 0.25],
    ]);
  });

  test("과목 코드가 표에 없는 형식은 숫자를 정하지 않은 형식보다 뒤에 온다", () => {
    // Given
    const detector = createDetector([
      makeBank("unlisted", {
        template: "XXX-SS-XXXX",
        subjects: [{ category: "ordinary", codes: ["01"] }],
      }),
      makeBank("plain"),
    ]);

    // When
    const ids = detector.detect("123991234").map((result) => result.institution.id);

    // Then
    expect(ids).toEqual(["plain", "unlisted"]);
  });

  test("합병 전 형식은 같은 조건의 현행 형식보다 뒤에 온다", () => {
    // Given
    const detector = createDetector([
      makeBank("merged", { ...startsWith("12"), kind: "merged-legacy" }),
      makeBank("current", startsWith("12")),
    ]);

    // When
    const ids = detector.detect("123456789").map((result) => result.institution.id);

    // Then
    expect(ids).toEqual(["current", "merged"]);
  });
});

describe("createDetector: 신뢰도", () => {
  const rivals = (...codes: string[]): Institution[] =>
    codes.map((code) => makeBank(`starts-with-${code}`, startsWith(code)));

  test.each([
    {
      name: "두 자리가 맞고 경쟁 기관이 없으면 high",
      institutions: rivals("12"),
      expected: "high",
    },
    { name: "한 자리만 맞으면 혼자여도 medium", institutions: rivals("1"), expected: "medium" },
    { name: "길이만 맞으면 혼자여도 low", institutions: [makeBank("plain")], expected: "low" },
    {
      name: "비슷하게 맞는 기관이 또 있으면 medium",
      institutions: [...rivals("123"), makeBank("same", startsWith("123"))],
      expected: "medium",
    },
  ])("$name", ({ institutions, expected }) => {
    // Given
    const detector = createDetector(institutions);

    // When
    const best = detector.detectBest("123456789");

    // Then
    expect(best?.confidence).toBe(expected);
  });

  test("숫자가 맞아도 비중이 10% 미만이면 low 다", () => {
    // Given
    const detector = createDetector(rivals("1234", "12"));

    // When
    const confidences = detector.detect("123456789").map((result) => result.confidence);

    // Then
    expect(confidences).toEqual(["high", "low"]);
  });
});

describe("createDetector: 입력 중(partial)", () => {
  const detector = createDetector([
    makeBank("long", { template: "XXXX-XXXXXXXX", ...startsWith("3333") }),
    makeBank("short", { template: "XXXXXX" }),
  ]);

  test("기본은 길이가 맞을 때까지 후보를 내지 않고, partial 은 더 긴 형식도 찾는다", () => {
    // When
    const idsOf = (partial: boolean): readonly string[] =>
      detector.detect("3333", { partial }).map((result) => result.institution.id);

    // Then
    expect(idsOf(false)).toEqual([]);
    expect(idsOf(true)).toEqual(["long", "short"]);
  });

  test("아직 다 입력하지 않은 코드는 입력한 자리까지만 센다", () => {
    // When
    const matched = ["3", "33", "333312", "34"].map(
      (input) =>
        detector.detect(input, { partial: true }).find((result) => result.institution.id === "long")
          ?.matchedDigits ?? null,
    );

    // Then
    expect(matched).toEqual([1, 2, 4, null]);
  });

  test("형식보다 긴 번호는 partial 이어도 후보가 아니다", () => {
    // When
    const results = detector.detect("3333123456789", { partial: true });

    // Then
    expect(results).toEqual([]);
  });
});

describe("createDetector: 옵션", () => {
  const detector = createDetector([
    { ...makeBank("bank", startsWith("12")), userBaseMillions: 3 },
    { ...makeBank("virtual", { ...startsWith("12"), kind: "virtual" }), userBaseMillions: 2 },
    { ...makeBank("broker", startsWith("12")), category: "securities" as const },
  ]);
  const INPUT = "123456789";

  test.each([
    [{}, ["bank", "virtual", "broker"]],
    [{ categories: ["bank"] as const }, ["bank", "virtual"]],
    [{ kinds: ["virtual"] as const }, ["virtual"]],
    [{ include: ["broker", "bank"] }, ["bank", "broker"]],
    [{ exclude: ["bank"] }, ["virtual", "broker"]],
    [{ include: ["bank"], exclude: ["bank"] }, []],
    [{ include: [] }, []],
    [{ limit: 2 }, ["bank", "virtual"]],
    [{ limit: 0 }, []],
    [{ limit: Number.POSITIVE_INFINITY }, ["bank", "virtual", "broker"]],
    [
      { categories: undefined, include: undefined, limit: undefined },
      ["bank", "virtual", "broker"],
    ],
  ])("%j 이면 %j 를 준다", (options, expected) => {
    // When
    const ids = detector.detect(INPUT, options).map((result) => result.institution.id);

    // Then
    expect(ids).toEqual(expected);
  });

  test("옵션으로 숨긴 기관도 비중 계산에는 남는다", () => {
    // Given
    const visible = detector.detect(INPUT)[0]?.share;

    // When
    const filtered = detector.detect(INPUT, { include: ["bank"] })[0]?.share;

    // Then
    expect(filtered).toBe(visible);
  });

  test("기본 limit 은 5다", () => {
    // Given
    const many = createDetector(["a", "b", "c", "d", "e", "f"].map((id) => makeBank(id)));

    // When
    const results = many.detect(INPUT);

    // Then
    expect(results).toHaveLength(5);
  });

  test.each([-1, 1.5, Number.NaN, Number.NEGATIVE_INFINITY])(
    "limit 이 %s 이면 입력과 관계없이 RangeError 를 던진다",
    (limit) => {
      // When
      const run = (): unknown => detector.detect("", { limit });

      // Then
      expect(run).toThrow(RangeError);
      expect(run).toThrow(
        `korean-account: limit must be a non-negative integer or Infinity (received ${limit})`,
      );
    },
  );
});

describe("createDetector: 기관 목록", () => {
  test("등록한 기관만 찾는다", () => {
    // Given
    const detector = createDetector([kb, toss]);

    // When
    const ids = detector.detect("110-123-456789").map((result) => result.institution.id);

    // Then
    expect(ids).not.toContain("shinhan");
  });

  test("같은 ID 가 두 번 나오면 뒤에 온 기관이 이긴다", () => {
    // Given
    const renamed = defineInstitution({ ...shinhan, nameKo: "신한" });

    // When
    const detector = createDetector([shinhan, kb, renamed]);

    // Then
    expect(detector.institutions.map((institution) => institution.nameKo)).toEqual([
      "신한",
      "KB국민은행",
    ]);
  });

  test("기관이 없으면 항상 빈 결과와 null 을 준다", () => {
    // Given
    const detector = createDetector([]);

    // When
    const results = [detector.detect("110-123-456789"), detector.detectBest("110-123-456789")];

    // Then
    expect(results).toEqual([[], null]);
  });
});

describe("createDetector: 잘못된 이용자 수", () => {
  test.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    "userBaseMillions 가 %s 이면 TypeError 를 던진다",
    (userBaseMillions) => {
      // When
      const create = (): unknown => createDetector([{ ...makeBank("bank"), userBaseMillions }]);

      // Then
      expect(create).toThrow(TypeError);
      expect(create).toThrow(
        `korean-account: userBaseMillions of bank must be a finite number >= 0 (received ${userBaseMillions})`,
      );
    },
  );

  test("이용자 수가 0이면 비중도 0이다", () => {
    // Given
    const detector = createDetector([{ ...makeBank("bank"), userBaseMillions: 0 }]);

    // When
    const result = detector.detectBest("123456789");

    // Then
    expect(result?.share).toBe(0);
  });
});

describe("createDetector: 잘못된 패턴", () => {
  const twoDigits = [{ category: "ordinary" as const, codes: ["01"] }];

  test.each<[string, Partial<AccountPattern>, string]>([
    [
      "X·S·- 가 아닌 글자",
      { template: "000-000" },
      'template must be groups of X and S joined by "-" (received 000-000)',
    ],
    [
      "떨어진 S",
      { template: "SX-SX", subjects: twoDigits },
      "template must keep its S digits together (received SX-SX)",
    ],
    [
      "S 는 있는데 과목이 없음",
      { template: "SS-XXXX" },
      "subjects must be listed exactly when the template has S digits (received SS-XXXX)",
    ],
    [
      "과목은 있는데 S 가 없음",
      { template: "XX-XXXX", subjects: twoDigits },
      "subjects must be listed exactly when the template has S digits (received XX-XXXX)",
    ],
    [
      "S 수와 다른 과목 코드",
      { template: "SSS-XXXX", subjects: twoDigits },
      "subject code must fill the S of SSS-XXXX (received 01)",
    ],
    [
      "거꾸로 된 범위",
      { template: "SS-XXXX", subjects: [{ category: "ordinary", codes: ["19~10"] }] },
      "code must be digits or an ascending range (received 19~10)",
    ],
    [
      "템플릿을 벗어난 조건",
      { template: "XX-XXXX", conditions: [{ start: 5, oneOf: ["12"] }] },
      "start must leave room for the codes in XX-XXXX (received 5)",
    ],
    [
      "길이가 다른 조건 코드",
      { template: "XX-XXXX", conditions: [{ start: 0, oneOf: ["1", "23"] }] },
      "codes at digit 0 of XX-XXXX must be listed and equally long (received [1, 23])",
    ],
    [
      "비어 있는 조건",
      { template: "XX-XXXX", conditions: [{ start: 0, noneOf: [] }] },
      "codes at digit 0 of XX-XXXX must be listed and equally long (received [])",
    ],
  ])("%s 은 TypeError 를 던진다", (_, pattern, message) => {
    // When
    const create = (): unknown => createDetector([makeBank("bank", pattern)]);

    // Then
    expect(create).toThrow(TypeError);
    expect(create).toThrow(`korean-account: ${message}`);
  });
});

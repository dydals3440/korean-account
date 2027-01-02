import { describe, expectTypeOf, test } from "vitest";

import { cmsServices, defineInstitution } from "../define";
import { institutions, kb, type RegisteredInstitution, shinhan } from "../registry";
import type { AccountPattern, DetectBestOptions, DetectOptions } from "../types";
import { createDetector } from "./create-detector";

const myBank = defineInstitution({
  id: "my-bank",
  code: "999",
  nameKo: "내 은행",
  category: "bank",
  aliases: [],
  patterns: [],
});

describe("createDetector 의 타입", () => {
  test("결과의 기관 ID 가 넘긴 기관들로 좁혀진다", () => {
    // Given
    const detector = createDetector([kb, shinhan, myBank]);

    // When
    type Best = NonNullable<ReturnType<typeof detector.detectBest>>;
    type Listed = ReturnType<typeof detector.detect>[number];

    // Then
    expectTypeOf<Best["institution"]["id"]>().toEqualTypeOf<"kb" | "shinhan" | "my-bank">();
    expectTypeOf<Listed["institution"]["id"]>().toEqualTypeOf<"kb" | "shinhan" | "my-bank">();
  });

  test("전체 레지스트리에 기관을 더해도 리터럴 ID 를 유지한다", () => {
    // Given
    const detector = createDetector([...institutions, myBank]);

    // When
    type Id = (typeof detector.institutions)[number]["id"];

    // Then
    expectTypeOf<Id>().toEqualTypeOf<RegisteredInstitution["id"] | "my-bank">();
  });

  test("include 는 아는 ID 를 제안하되 다른 문자열도 받는다", () => {
    // Given
    const { detect } = createDetector([kb, shinhan]);

    // Then
    expectTypeOf(detect).toBeCallableWith("110", { include: ["kb"] });
    expectTypeOf(detect).toBeCallableWith("110", { include: ["id-from-server"] });
  });

  test("따로 선언한 DetectOptions 와 string[] 도 그대로 넘길 수 있다", () => {
    // Given
    const { detect } = createDetector([kb, shinhan]);
    const ids: string[] = ["kb"];
    const options: DetectOptions = { include: ids };

    // Then
    expectTypeOf(detect).toBeCallableWith("110", options);
    expectTypeOf(detect).toBeCallableWith("110", { include: ids });
  });

  test("detectBest 는 limit 을 받지 않는다", () => {
    // Then
    expectTypeOf<DetectBestOptions>().not.toHaveProperty("limit");
    expectTypeOf<DetectOptions>().toHaveProperty("limit");
  });
});

describe("AccountPattern 의 타입", () => {
  test("선택 필드에 undefined 를 명시할 수 있다", () => {
    // Given
    const pattern: AccountPattern = {
      template: "XXX-XXXXXX",
      kind: "new",
      services: cmsServices(),
      conditions: undefined,
      subjects: undefined,
    };

    // Then
    expectTypeOf(pattern).toEqualTypeOf<AccountPattern>();
  });

  test("한 조건에 oneOf 와 noneOf 를 함께 쓸 수 없다", () => {
    // Given
    const pattern = { template: "XXX", kind: "new", services: cmsServices() } as const;

    // Then
    const invalid: AccountPattern = {
      ...pattern,
      // @ts-expect-error a condition either lists digits or excludes them
      conditions: [{ start: 0, oneOf: ["1"], noneOf: ["2"] }],
    };
    expectTypeOf(invalid).toEqualTypeOf<AccountPattern>();
  });
});

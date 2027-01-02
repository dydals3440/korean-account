import { describe, expect, test } from "vitest";

import type { DetectionResult, DetectOptions } from "../types";
import { detect } from "./detect";
import { createRandom, type Sample, sampleRegistry } from "./evaluation.fixtures";

// Random numbers drawn from the registry, weighted by the estimated number of accounts. They
// show how well the formats can be told apart, not how often real accounts are detected.
// The floors sit just below the measured values. Raise them when detection improves.

const SAMPLES = sampleRegistry(40, 0xacc0);
const TOTAL_WEIGHT = SAMPLES.reduce((sum, { weight }) => sum + weight, 0);

const shareOf = (samples: readonly Sample[], total = TOTAL_WEIGHT): number =>
  samples.reduce((sum, { weight }) => sum + weight, 0) / total;

const isIssuedBy =
  ({ institutionId }: Sample) =>
  ({ institution }: DetectionResult): boolean =>
    institution.id === institutionId;

describe("평가: 다 입력한 번호", () => {
  const evaluated = SAMPLES.map((sample) => ({ ...sample, results: detect(sample.digits) }));

  test.each([
    [1, 0.66],
    [3, 0.88],
    [5, 0.92],
  ])("정답 기관이 %i순위 안에 드는 비율이 %f 이상이다", (rank, floor) => {
    // When
    const hits = evaluated.filter((sample) =>
      sample.results.slice(0, rank).some(isIssuedBy(sample)),
    );

    // Then
    expect(shareOf(hits)).toBeGreaterThanOrEqual(floor);
  });

  test("high 는 번호의 43% 이상에 붙고, 그중 90% 이상이 맞는다", () => {
    // Given
    const confident = evaluated.filter(({ results }) => results[0]?.confidence === "high");

    // When
    const correct = confident.filter((sample) =>
      sample.results.slice(0, 1).some(isIssuedBy(sample)),
    );

    // Then
    expect(shareOf(confident)).toBeGreaterThanOrEqual(0.43);
    expect(shareOf(correct) / shareOf(confident)).toBeGreaterThanOrEqual(0.9);
  });

  test("정답 기관은 limit 을 풀면 언제나 목록에 있다", () => {
    // When
    const missing = SAMPLES.filter(
      (sample) =>
        !detect(sample.digits, { limit: Number.POSITIVE_INFINITY }).some(isIssuedBy(sample)),
    );

    // Then
    expect(missing).toEqual([]);
  });
});

describe("평가: 입력 중인 번호", () => {
  test.each([
    [4, 0.67],
    [8, 0.78],
    [11, 0.84],
  ])("앞 %i자리로 정답 기관이 5순위 안에 드는 비율이 %f 이상이다", (length, floor) => {
    // Given
    const typed = SAMPLES.filter(({ digits }) => digits.length >= length);

    // When
    const hits = typed.filter((sample) =>
      detect(sample.digits.slice(0, length), { partial: true }).some(isIssuedBy(sample)),
    );

    // Then
    expect(shareOf(hits) / shareOf(typed)).toBeGreaterThanOrEqual(floor);
  });
});

describe("무작위 입력에서 항상 지키는 것", () => {
  const random = createRandom(0x5eed);
  const INPUTS = Array.from({ length: 2000 }, (_, index) =>
    Array.from({ length: 1 + (index % 16) }, () => Math.floor(random() * 10)).join(""),
  );
  const OPTIONS: readonly DetectOptions[] = [
    { limit: Number.POSITIVE_INFINITY },
    { limit: Number.POSITIVE_INFINITY, partial: true },
  ];
  const everyResults = OPTIONS.flatMap((options) => INPUTS.map((input) => detect(input, options)));

  test("기관마다 한 번만 나오고 비중이 큰 순서다", () => {
    // When
    const broken = everyResults.filter((results) => {
      const ids = results.map(({ institution }) => institution.id);
      const isSorted = results.every(
        ({ share }, index) => index === 0 || share <= (results[index - 1]?.share ?? 0),
      );
      return new Set(ids).size !== ids.length || !isSorted;
    });

    // Then
    expect(broken).toEqual([]);
  });

  test("비중의 합은 1이고 high 는 많아야 하나다", () => {
    // When
    const broken = everyResults
      .filter((results) => results.length > 0)
      .filter((results) => {
        const total = results.reduce((sum, { share }) => sum + share, 0);
        const highs = results.filter(({ confidence }) => confidence === "high");
        return Math.abs(total - 1) > 1e-9 || highs.length > 1;
      });

    // Then
    expect(broken).toEqual([]);
  });

  test("일치한 숫자가 없으면 low 다", () => {
    // When
    const unsupported = everyResults
      .flat()
      .filter(({ matchedDigits, confidence }) => matchedDigits === 0 && confidence !== "low");

    // Then
    expect(unsupported).toEqual([]);
  });
});

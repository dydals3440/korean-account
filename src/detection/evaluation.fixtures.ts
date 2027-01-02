import { institutions } from "../registry";
import type { AccountKind } from "../types";
import { type CodeSpan, type CompiledPattern, compilePattern } from "./_internal/compile-pattern";
import { matchPattern } from "./_internal/match-pattern";

/** A random number in one format of one institution. */
export interface Sample {
  readonly institutionId: string;
  readonly digits: string;
  /** Estimated number of accounts the sample stands for. */
  readonly weight: number;
}

/** Assumed mix of the accounts of one institution; the KFTC table does not say. */
const ACCOUNTS_PER_KIND: Readonly<Record<AccountKind, number>> = {
  new: 1,
  old: 0.5,
  virtual: 0.15,
  lifetime: 0.05,
  "incoming-only": 0.05,
  "merged-legacy": 0.1,
};

/** Share of transfer accounts per customer, as in `weigh.ts`. */
const TRANSFERS_PER_USER = { bank: 1, "non-bank": 0.6, securities: 0.25, clearing: 0 } as const;

const MAX_ATTEMPTS = 1000;

/** Deterministic PRNG (mulberry32) returning floats in [0, 1). */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draws `perPattern` numbers from every format, each listed code being equally likely. */
export function sampleRegistry(perPattern: number, seed: number): readonly Sample[] {
  const random = createRandom(seed);
  return institutions.flatMap(({ id, category, userBaseMillions, patterns }) => {
    const accounts = userBaseMillions === undefined ? 0 : userBaseMillions;
    const mix = patterns.reduce((sum, { kind }) => sum + ACCOUNTS_PER_KIND[kind], 0);
    return patterns.flatMap((pattern) => {
      const weight =
        (accounts * TRANSFERS_PER_USER[category] * ACCOUNTS_PER_KIND[pattern.kind]) /
        (mix * perPattern);
      const compiled = compilePattern(pattern);
      return Array.from({ length: perPattern }, () => ({
        institutionId: id,
        digits: sampleDigits(compiled, random),
        weight,
      }));
    });
  });
}

function sampleDigits(pattern: CompiledPattern, random: () => number): string {
  const pick = (codes: readonly string[]): string =>
    codes[Math.floor(random() * codes.length)] ?? "";
  const spans: readonly CodeSpan[] = [
    ...pattern.required,
    ...(pattern.subjectSpan === null ? [] : [pattern.subjectSpan]),
  ];

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const blank = Array.from({ length: pattern.digitCount }, () => Math.floor(random() * 10));
    const digits = spans.reduce(
      (filled, { start, length, codes }) =>
        filled.slice(0, start) + pick([...codes]) + filled.slice(start + length),
      blank.join(""),
    );
    if (matchPattern(digits, pattern) !== null) {
      return digits;
    }
  }
  throw new Error(`no number fits ${pattern.template}`);
}

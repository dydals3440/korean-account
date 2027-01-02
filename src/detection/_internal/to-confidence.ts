import type { Confidence } from "../../types";

const HIGH_MIN_SHARE = 0.9;
const HIGH_MIN_DIGITS = 2;
const MEDIUM_MIN_SHARE = 0.1;

/** Grades a candidate by its share of the likelihood and the digits that support it. */
export function toConfidence(share: number, matchedDigits: number): Confidence {
  if (matchedDigits === 0 || share < MEDIUM_MIN_SHARE) {
    return "low";
  }
  return share >= HIGH_MIN_SHARE && matchedDigits >= HIGH_MIN_DIGITS ? "high" : "medium";
}

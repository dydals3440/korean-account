import type { Subject } from "../../types";
import type { CodeSpan, CompiledPattern } from "./compile-pattern";

/** How a number fits one format. */
export interface PatternMatch {
  readonly subject: Subject | null;
  /** Digits that agree with the codes of the format. */
  readonly matchedDigits: number;
  /** The format lists subject codes, and the number holds a different one. */
  readonly hasUnlistedSubject: boolean;
}

/**
 * Checks digits against a format at least as long. Spans the digits have not reached yet
 * neither count nor rule the format out.
 *
 * @returns The match, or `null` when a fixed digit rules the format out.
 */
export function matchPattern(digits: string, pattern: CompiledPattern): PatternMatch | null {
  const typedAt = ({ start, length }: CodeSpan): string => digits.slice(start, start + length);
  const { required, excluded, subjectSpan, subjectByCode } = pattern;

  const isRuledOut =
    required.some((span) => !span.prefixes.has(typedAt(span))) ||
    excluded.some((span) => span.codes.has(typedAt(span)));
  if (isRuledOut) {
    return null;
  }

  const fixedDigits = required.reduce((sum, span) => sum + typedAt(span).length, 0);
  if (subjectSpan === null) {
    return { subject: null, matchedDigits: fixedDigits, hasUnlistedSubject: false };
  }

  const typedCode = typedAt(subjectSpan);
  if (!subjectSpan.prefixes.has(typedCode)) {
    return { subject: null, matchedDigits: 0, hasUnlistedSubject: true };
  }
  return {
    subject: subjectByCode.get(typedCode) ?? null,
    matchedDigits: fixedDigits + typedCode.length,
    hasUnlistedSubject: false,
  };
}

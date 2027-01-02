import { subjectCategoryLabels } from "../../labels";
import type { AccountKind, AccountPattern, CmsServices, Subject } from "../../types";
import { expandCodes } from "./expand-codes";

/** Digits at one position and the codes listed for them. */
export interface CodeSpan {
  readonly start: number;
  readonly length: number;
  readonly codes: ReadonlySet<string>;
  /** Every beginning of every code, so half-typed digits can be looked up like full ones. */
  readonly prefixes: ReadonlySet<string>;
}

/** An `AccountPattern` with its template parsed and its codes expanded. */
export interface CompiledPattern {
  readonly template: string;
  readonly kind: AccountKind;
  readonly services: CmsServices;
  readonly digitCount: number;
  /** `oneOf` conditions. */
  readonly required: readonly CodeSpan[];
  /** `noneOf` conditions. */
  readonly excluded: readonly CodeSpan[];
  /** Position of the subject code, or `null` when the format has none. */
  readonly subjectSpan: CodeSpan | null;
  readonly subjectByCode: ReadonlyMap<string, Subject>;
  /** Positions that `required` and `subjectSpan` cover, each once even where they overlap. */
  readonly fixedPositions: readonly number[];
}

const TEMPLATE_SYNTAX = /^[XS]+(?:-[XS]+)*$/;

/**
 * Prepares a pattern for matching.
 *
 * @throws {TypeError} When the template is malformed or codes do not fit it.
 */
export function compilePattern(pattern: AccountPattern): CompiledPattern {
  const { template, kind, services, conditions = [], subjects = [] } = pattern;
  assert(
    TEMPLATE_SYNTAX.test(template),
    'template must be groups of X and S joined by "-"',
    template,
  );

  const layout = template.replaceAll("-", "");
  const toSpan = (start: number, codes: readonly string[]): CodeSpan => {
    const length = codes[0]?.length ?? 0;
    const isInside = Number.isInteger(start) && 0 <= start && start + length <= layout.length;
    assert(isInside, `start must leave room for the codes in ${template}`, String(start));
    assert(
      length > 0 && codes.every((code) => code.length === length),
      `codes at digit ${start} of ${template} must be listed and equally long`,
      `[${codes.join(", ")}]`,
    );
    return { start, length, codes: new Set(codes), prefixes: new Set(codes.flatMap(toPrefixes)) };
  };

  const [subjectDigits = "", ...strayDigits] = layout.match(/S+/g) ?? [];
  const subjectByCode = indexSubjects(pattern);
  assert(strayDigits.length === 0, "template must keep its S digits together", template);
  assert(
    (subjectDigits === "") === (subjects.length === 0),
    "subjects must be listed exactly when the template has S digits",
    template,
  );
  for (const code of subjectByCode.keys()) {
    assert(
      code.length === subjectDigits.length,
      `subject code must fill the S of ${template}`,
      code,
    );
  }

  const required = conditions.flatMap(({ start, oneOf }) =>
    oneOf === undefined ? [] : [toSpan(start, expandCodes(oneOf))],
  );
  const subjectSpan =
    subjectDigits === "" ? null : toSpan(layout.indexOf("S"), [...subjectByCode.keys()]);

  return {
    template,
    kind,
    services,
    digitCount: layout.length,
    required,
    excluded: conditions.flatMap(({ start, noneOf }) =>
      noneOf === undefined ? [] : [toSpan(start, expandCodes(noneOf))],
    ),
    subjectSpan,
    subjectByCode,
    fixedPositions: listPositions(subjectSpan === null ? required : [...required, subjectSpan]),
  };
}

function listPositions(spans: readonly CodeSpan[]): readonly number[] {
  const positions = spans.flatMap(({ start, length }) =>
    Array.from({ length }, (_, offset) => start + offset),
  );
  return [...new Set(positions)];
}

/** Maps every code to its subject; the first group that lists a code wins. */
function indexSubjects({ subjects = [] }: AccountPattern): ReadonlyMap<string, Subject> {
  const subjectByCode = new Map<string, Subject>();
  for (const { category, codes, label = subjectCategoryLabels[category] } of subjects) {
    for (const code of expandCodes(codes)) {
      if (!subjectByCode.has(code)) {
        subjectByCode.set(code, { code, category, label });
      }
    }
  }
  return subjectByCode;
}

/** `"110"` becomes `["", "1", "11", "110"]`. */
function toPrefixes(code: string): readonly string[] {
  return Array.from({ length: code.length + 1 }, (_, end) => code.slice(0, end));
}

function assert(condition: boolean, rule: string, received: string): asserts condition {
  if (!condition) {
    throw new TypeError(`korean-account: ${rule} (received ${received})`);
  }
}

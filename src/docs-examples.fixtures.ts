import { parseSync, transformWithOxc } from "vite";

/** One `// =>` comment of an example with the value its expression really gives. */
export interface Claim {
  readonly code: string;
  readonly actual: unknown;
  readonly expected: unknown;
}

/** Modules that examples may import, by specifier. */
export type ExampleModules = Readonly<Record<string, object>>;

interface Edit {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

const CLAIM = /^ => ([\s\S]*)$/;

/**
 * Runs an example and collects its claims. A claim is an expression statement followed by
 * `// => value`, on the same line or on the lines below.
 *
 * @param source - TypeScript source of the example.
 * @param modules - What `import` statements resolve to.
 * @param globals - Names the example may use without importing them.
 */
export async function runExample(
  source: string,
  modules: ExampleModules,
  globals: object = {},
): Promise<readonly Claim[]> {
  const { program, comments } = parseSync("example.ts", source);
  const edits = program.body.flatMap((statement): Edit[] => {
    if (statement.type === "ImportDeclaration") {
      return [{ ...rangeOf(statement), text: toDestructuring(source, statement) }];
    }
    if (statement.type !== "ExpressionStatement") {
      return [];
    }
    const claim = readClaim(source, comments, statement.end);
    if (claim === null) {
      return [];
    }
    const code = source.slice(statement.expression.start, statement.expression.end);
    const text = `__claim(${JSON.stringify(code)}, ${code}, (${claim.expected}));`;
    return [{ start: statement.start, end: claim.end, text }];
  });

  const runnable = edits.reduceRight(
    (text, edit) => text.slice(0, edit.start) + edit.text + text.slice(edit.end),
    source,
  );
  const { code } = await transformWithOxc(runnable, "example.ts");
  const claims: Claim[] = [];
  const names = ["__modules", "__claim", ...Object.keys(globals)];
  const AsyncFunction = (async () => {}).constructor as new (
    ...args: string[]
  ) => (...values: unknown[]) => Promise<void>;
  await new AsyncFunction(...names, code)(
    modules,
    (claimed: string, actual: unknown, expected: unknown) => {
      claims.push({ code: claimed, actual, expected });
    },
    ...Object.values(globals),
  );
  return claims;
}

/** Joins the line comments right after `start` when the first one is a claim. */
function readClaim(
  source: string,
  comments: readonly { value: string; start: number; end: number }[],
  start: number,
): { readonly expected: string; readonly end: number } | null {
  let end = start;
  const lines: string[] = [];
  for (const comment of comments) {
    const isNext = comment.start >= end && /^\s*$/.test(source.slice(end, comment.start));
    const isSeparated = /\n\s*\n/.test(source.slice(end, comment.start));
    if (!isNext || isSeparated) {
      continue;
    }
    lines.push(comment.value);
    end = comment.end;
  }
  const expected = CLAIM.exec(lines.join("\n"))?.[1];
  return expected === undefined ? null : { expected, end };
}

const rangeOf = ({ start, end }: { start: number; end: number }): Pick<Edit, "start" | "end"> => ({
  start,
  end,
});

/** `import { a, b as c } from "x"` becomes `const { a, b: c } = __modules["x"]`. */
function toDestructuring(
  source: string,
  declaration: { readonly start: number; readonly end: number },
): string {
  const text = source.slice(declaration.start, declaration.end);
  const [, names = "", specifier = ""] = /^import \{([^}]*)\} from "([^"]+)";?$/.exec(text) ?? [];
  const namespace = /^import \* as (\w+) from "([^"]+)";?$/.exec(text);
  if (namespace !== null) {
    return `const ${namespace[1]} = __modules[${JSON.stringify(namespace[2])}];`;
  }
  if (specifier === "") {
    return "";
  }
  const values = names
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name !== "" && !name.startsWith("type "))
    .map((name) => name.replace(" as ", ": "));
  return `const { ${values.join(", ")} } = __modules[${JSON.stringify(specifier)}];`;
}

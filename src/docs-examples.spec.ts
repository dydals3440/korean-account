import { readdirSync, readFileSync } from "node:fs";

import * as arktypeLibrary from "arktype";
import * as valibotLibrary from "valibot";
import { describe, expect, test } from "vitest";
import * as yupLibrary from "yup";
import * as zodLibrary from "zod";

import * as api from ".";
import * as arktype from "./adapters/arktype";
import * as standardSchema from "./adapters/standard-schema";
import * as valibot from "./adapters/valibot";
import * as yup from "./adapters/yup";
import * as zod from "./adapters/zod";
import { type ExampleModules, runExample } from "./docs-examples.fixtures";

const MODULES: ExampleModules = {
  "korean-account": api,
  "korean-account/arktype": arktype,
  "korean-account/standard-schema": standardSchema,
  "korean-account/valibot": valibot,
  "korean-account/yup": yup,
  "korean-account/zod": zod,
  arktype: arktypeLibrary,
  valibot: valibotLibrary,
  yup: yupLibrary,
  zod: zodLibrary,
};

const ROOT = new URL("../", import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, ROOT), "utf8");
const list = (directory: string, extension: string): readonly string[] =>
  readdirSync(new URL(directory, ROOT), { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(extension))
    .map((path) => `${directory}/${path.replaceAll("\\", "/")}`);

/** Code blocks marked `ts`; `ts ignore` marks the ones that need a server or a framework. */
const extractMarkdownExamples = (source: string): readonly string[] =>
  [...source.matchAll(/^```ts\n([\s\S]*?)^```$/gm)].map(([, code = ""]) => code);

/** `@example` blocks of JSDoc comments, without the title that may follow the tag. */
const extractJsDocExamples = (source: string): readonly string[] =>
  [...source.matchAll(/\/\*\*[\s\S]*?\*\//g)].flatMap(([comment]) =>
    comment
      .replace(/^\/\*\*|\*\/$/g, "")
      .replace(/^ *\* ?/gm, "")
      .split(/^@(?=\w)/m)
      .filter((block) => block.startsWith("example"))
      .map((block) => block.slice(block.indexOf("\n") + 1)),
  );

const isClaiming = (code: string): boolean => code.includes("// =>");

describe("Markdown 문서의 예제", () => {
  const examples = ["README.md", "README.en.md", ...list("docs", ".md")].flatMap((path) =>
    extractMarkdownExamples(read(path)).map((code, index) => ({
      name: `${path} #${index + 1}`,
      code,
    })),
  );

  test.each(examples)("$name 이 적힌 대로 동작한다", async ({ code }) => {
    // When
    const claims = await runExample(code, MODULES);

    // Then
    for (const claim of claims) {
      expect(claim.actual, claim.code).toEqual(claim.expected);
    }
  });
});

describe("JSDoc 의 예제", () => {
  const examples = list("src", ".ts")
    .filter((path) => !/\.(spec|fixtures|bench)\.ts$/.test(path) && !path.includes("/adapters/"))
    .flatMap((path) =>
      extractJsDocExamples(read(path))
        .filter(isClaiming)
        .map((code, index) => ({ name: `${path} #${index + 1}`, code })),
    );

  test.each(examples)("$name 이 적힌 대로 동작한다", async ({ code }) => {
    // When
    const claims = await runExample(code, MODULES, api);

    // Then
    expect(claims.length).toBeGreaterThan(0);
    for (const claim of claims) {
      expect(claim.actual, claim.code).toEqual(claim.expected);
    }
  });
});

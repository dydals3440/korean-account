// Runs the built dist on the current Node so CI can prove every `engines.node`
// version in its matrix executes the artifact, not just the build toolchain.

import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL("..", import.meta.url));
const importDist = (path) => import(pathToFileURL(`${root}${path}`).href);
const pkg = JSON.parse(readFileSync(`${root}package.json`, "utf8"));

const failures = [];
const check = (label, fn) => {
  try {
    fn();
    console.log(`  ✓ ${label}`);
  } catch (error) {
    failures.push(`${label} — ${error.message}`);
    console.log(`  ✗ ${label}`);
  }
};

const [major, minor] = process.versions.node.split(".").map(Number);
const [reqMajor, reqMinor] = pkg.engines.node
  .replaceAll(/[^\d.]/g, "")
  .split(".")
  .map(Number);
if (major < reqMajor || (major === reqMajor && minor < (reqMinor ?? 0))) {
  console.error(`This Node (${process.versions.node}) is below engines (${pkg.engines.node}).`);
  process.exit(1);
}

console.log(`Node ${process.versions.node} · engines ${pkg.engines.node}\n`);

const esm = await importDist("dist/index.js");
const cjs = require(`${root}dist/index.cjs`);

const ACCOUNT = "3333-12-3456789";

for (const [format, api] of Object.entries({ ESM: esm, CJS: cjs })) {
  check(`${format} detects with the full registry`, () => {
    const best = api.detectBest(ACCOUNT);
    if (best?.institution.id !== "kakao" || best.confidence !== "high") {
      throw new Error(`got ${best?.institution.id} ${best?.confidence}`);
    }
    if (api.detect("3333", { partial: true })[0]?.institution.id !== "kakao") {
      throw new Error("partial input");
    }
  });

  check(`${format} detects with a scoped detector`, () => {
    const detector = api.createDetector([api.kb, api.shinhan]);
    const best = detector.detectBest("110-123-456789");
    if (best?.institution.id !== "shinhan") throw new Error(`got ${best?.institution.id}`);
  });

  check(`${format} looks up, normalizes and formats`, () => {
    if (api.institutions.length !== 56) throw new Error(`${api.institutions.length} institutions`);
    if (api.getInstitution("088").nameKo !== "신한은행") throw new Error("getInstitution");
    if (api.normalizeAccount(ACCOUNT) !== "3333123456789") throw new Error("normalizeAccount");
    if (api.formatAccount("1101", "XXX-XXX") !== "110-1") throw new Error("formatAccount");
  });
}

check("ESM and CJS give the same results", () => {
  const [a, b] = [esm, cjs].map((api) => JSON.stringify(api.detect(ACCOUNT)));
  if (a !== b) throw new Error("results differ");
});

// Each validator peer may only be imported from its own adapter directory.
// The regex includes a trailing [/'"] so subpath imports ("yup/lib/…") are
// caught too.
const ADAPTER_LIBS = ["zod", "valibot", "yup", "arktype"];
check("no module outside adapters/<lib> imports <lib>", () => {
  for (const lib of ADAPTER_LIBS) {
    const files = globSync(`${root}dist/**/*.{js,cjs}`).filter(
      (file) => !file.includes(`${sep}adapters${sep}${lib}${sep}`),
    );
    if (files.length < 10) throw new Error("glob matched suspiciously few files");
    const leak = new RegExp(`from\\s*["']${lib}["'/]|require\\(\\s*["']${lib}["'/]`);
    for (const file of files) {
      if (leak.test(readFileSync(file, "utf8"))) throw new Error(`${file} imports ${lib}`);
    }
  }
});

// The standard-schema adapter claims zero dependencies — enforce literally:
// no bare-specifier import anywhere in its emitted modules.
check("standard-schema adapter imports no external module", () => {
  const files = globSync(`${root}dist/adapters/standard-schema/**/*.{js,cjs}`);
  if (files.length < 2) throw new Error("standard-schema dist files missing");
  for (const file of files) {
    // JSDoc examples show `import … from "korean-account"`; only code counts.
    const code = readFileSync(file, "utf8")
      .replaceAll(/\/\*[\s\S]*?\*\//g, "")
      .replaceAll(/^\s*\/\/.*$/gm, "");
    if (/from\s*["'][^./]|require\(\s*["'][^./]/.test(code)) {
      throw new Error(`${file} imports an external module`);
    }
  }
});

const stdEsm = await importDist("dist/adapters/standard-schema/index.js");
const stdCjs = require(`${root}dist/adapters/standard-schema/index.cjs`);

check("standard-schema adapter validates (ESM+CJS)", () => {
  for (const std of [stdEsm, stdCjs]) {
    const pass = std.accountSchema["~standard"].validate("110-123-456789");
    const failCase = std.accountSchema["~standard"].validate("12345");
    if (pass.issues || !failCase.issues) throw new Error("unexpected validate result");
  }
});

if (failures.length > 0) {
  console.error(`\n${failures.length} failure(s):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log("\nRuntime compatibility OK.");

// Test the shipped artifact in a fresh project with each supported peer.
// Once BASELINE_VERSION is on npm, it also checks that the artifact is a drop-in replacement.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import spawn from "cross-spawn";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const typescript = process.env.CONSUMER_TYPESCRIPT ?? pkg.devDependencies.typescript;
assert.match(typescript, /^\^?\d+\.\d+\.\d+$/);
const runtimeOnly = process.env.CONSUMER_RUNTIME_ONLY === "true";
const legacyEsm = typescript === "5.1.6";
const selected = process.argv.slice(2);
// Consumers upgrading from this release must keep compiling and running. Until it is published
// there is nothing to compare with.
const BASELINE_VERSION = "1.0.0";

// Inferred schema types a consumer relies on, checked against each installed peer version.
const INFERENCE_CHECKS = {
  zod: `
    import type { z } from "zod";
    import * as schemas from "korean-account/zod";
    const custom = schemas.createDetectionSchema(["my-bank"]);
    export const zodChecks: [
      Equal<z.input<typeof schemas.accountSchema>, string>,
      Equal<z.infer<typeof schemas.accountSchema>, string>,
      Equal<z.infer<typeof schemas.institutionIdSchema>, InstitutionId>,
      Equal<z.infer<typeof schemas.detectionSchema>, DetectionPayload<InstitutionId>>,
      Equal<z.infer<typeof custom>, DetectionPayload<"my-bank">>,
    ] = [true, true, true, true, true];
  `,
  valibot: `
    import type * as v from "valibot";
    import * as schemas from "korean-account/valibot";
    const custom = schemas.createDetectionSchema(["my-bank"]);
    export const valibotChecks: [
      Equal<v.InferInput<typeof schemas.accountSchema>, string>,
      Equal<v.InferOutput<typeof schemas.detectionSchema>, DetectionPayload<InstitutionId>>,
      Equal<v.InferOutput<typeof custom>, DetectionPayload<"my-bank">>,
    ] = [true, true, true];
  `,
  yup: `
    import type { InferType } from "yup";
    import * as schemas from "korean-account/yup";
    const custom = schemas.createDetectionSchema(["my-bank"]);
    export const yupChecks: [
      Equal<InferType<typeof schemas.accountSchema>, string>,
      Equal<InferType<typeof schemas.detectionSchema>, DetectionPayload<InstitutionId>>,
      Equal<InferType<typeof custom>, DetectionPayload<"my-bank">>,
    ] = [true, true, true];
  `,
  arktype: `
    import * as schemas from "korean-account/arktype";
    const custom = schemas.createDetectionSchema(["my-bank"]);
    export const arktypeChecks: [
      Equal<(typeof schemas.accountSchema)["infer"], string>,
      Equal<(typeof schemas.detectionSchema)["infer"], DetectionPayload<InstitutionId>>,
      Equal<(typeof custom)["infer"], DetectionPayload<"my-bank">>,
    ] = [true, true, true];
  `,
};

/** Type-level equality test, strict about `any` and optional modifiers. */
const EQUAL_TYPE = `
  type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
`;

const ALL_PEER_CASES = [
  "none",
  "zod@3.23.0",
  "zod@^3",
  "zod@4.0.0",
  "zod@^4",
  "valibot@1.0.0",
  "valibot@^1",
  "yup@1.4.0",
  "yup@^1",
  "arktype@2.1.0",
  "arktype@^2",
];
const LEGACY_ESM_PEER_CASES = ["arktype@2.1.0", "arktype@^2"];
const defaultCases = legacyEsm ? LEGACY_ESM_PEER_CASES : ALL_PEER_CASES;
const cases = selected.length > 0 ? selected : defaultCases;
for (const peer of cases) {
  assert.match(peer, /^(none|(?:zod|valibot|yup|arktype)@\^?\d+(?:\.\d+){0,2})$/);
}

function run(command, args, cwd) {
  const result = spawn.sync(command, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
    env: { ...process.env, npm_config_update_notifier: "false" },
  });
  if (result.error || result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed\n${result.error ?? ""}${result.stdout}${result.stderr}`,
    );
  }
  return result.stdout;
}

const publishedVersions = JSON.parse(run("npm", ["view", "korean-account", "versions", "--json"]));
const hasBaseline = publishedVersions.includes(BASELINE_VERSION);

// Deliberately include a space to exercise Windows .cmd argument escaping.
const temp = mkdtempSync(join(tmpdir(), "korean-account consumer-"));
try {
  const tarball = process.env.CONSUMER_TARBALL
    ? resolve(process.env.CONSUMER_TARBALL)
    : join(temp, "package.tgz");
  if (!process.env.CONSUMER_TARBALL) run("pnpm", ["pack", "--out", tarball], root);
  for (const peer of cases) {
    const cwd = mkdtempSync(join(temp, "case-"));
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ private: true, type: "module" }));
    run(
      "npm",
      [
        "install",
        "--ignore-scripts",
        "--omit=peer",
        "--no-audit",
        "--no-fund",
        "--package-lock=false",
        tarball,
        ...(hasBaseline ? [`korean-account-baseline@npm:korean-account@${BASELINE_VERSION}`] : []),
        ...(runtimeOnly ? [] : [`typescript@${typescript}`]),
        ...(peer === "none" ? [] : [peer]),
        // ArkType's own declarations refer to NodeJS and buffer types.
        ...(!runtimeOnly && peer.startsWith("arktype@") ? ["@types/node@^22"] : []),
      ],
      cwd,
    );

    const adapter = peer === "none" ? null : peer.split("@")[0];
    const entries = ["", "/standard-schema", ...(adapter ? [`/${adapter}`] : [])];
    const checks = `
      import assert from "node:assert/strict";
      import { createRequire } from "node:module";
      const require = createRequire(import.meta.url);
      const entries = ${JSON.stringify(entries)};
      const adapter = ${JSON.stringify(adapter)};
      const hasBaseline = ${hasBaseline};
      const account = "3333-12-3456789";

      for (const mode of ["import", "require"]) {
        const load = name => mode === "import" ? import(name) : require(name);
        const api = await load("korean-account");
        const best = api.detectBest(account);
        assert.equal(best?.institution.id, "kakao");
        assert.equal(best.confidence, "high");
        assert.equal(api.detect("110-123-456789")[0]?.institution.id, "shinhan");
        assert.equal(api.createDetector([api.kb, api.shinhan]).detectBest("110-123-456789")?.institution.id, "shinhan");
        assert.equal(api.getInstitution("081").id, "hana");
        const payload = JSON.parse(JSON.stringify(api.toDetectionPayload(best)));

        for (const entry of entries.filter(Boolean)) {
          const schemas = await load("korean-account" + entry);
          const lib = entry.slice(1);
          const validator = lib === "valibot" ? await load("valibot") : null;
          const accepts = (schema, value) => {
            if (lib === "standard-schema") return !schema["~standard"].validate(value).issues;
            if (lib === "zod") return schema.safeParse(value).success;
            if (lib === "valibot") return validator.safeParse(schema, value).success;
            if (lib === "yup") return schema.isValidSync(value);
            return schema.allows(value);
          };
          const valid = {
            accountSchema: account, institutionIdSchema: "shinhan", accountKindSchema: "new",
            subjectCategorySchema: "savings", detectionSchema: payload,
          };
          for (const [name, value] of Object.entries(valid)) {
            assert.equal(accepts(schemas[name], value), true, mode + entry + " " + name);
            for (const input of [undefined, null, 42, "invalid"]) {
              assert.equal(accepts(schemas[name], input), false, mode + entry + " " + name + " " + input);
            }
          }
          for (const broken of [{ share: 2 }, { share: NaN }, { matchedDigits: -1 }, { institutionId: "x" }]) {
            assert.equal(accepts(schemas.detectionSchema, { ...payload, ...broken }), false);
          }
          if (lib === "arktype") {
            // A function-valued message is not resolved below arktype 2.1.20: it renders "$ark.message".
            assert.equal(String(schemas.institutionIdSchema("unknown")), "지원하지 않는 금융기관입니다.");
          }
        }

        if (hasBaseline) {
          for (const entry of entries) {
            const keys = value => Object.keys(value).filter(key => key !== "__esModule");
            const current = keys(await load("korean-account" + entry));
            const removed = keys(await load("korean-account-baseline" + entry)).filter(key => !current.includes(key));
            assert.deepEqual(removed, [], mode + entry + " removed exports");
          }
          const ids = lib => lib.institutions.map(institution => institution.id);
          const removedIds = ids(await load("korean-account-baseline")).filter(id => !ids(api).includes(id));
          assert.deepEqual(removedIds, [], "removed institutions");
        }
      }

      const currentPackage = require("korean-account/package.json");
      assert.equal(Object.keys(currentPackage.dependencies ?? {}).length, 0);
      for (const other of ["zod", "valibot", "yup", "arktype"].filter(name => name !== adapter)) {
        assert.throws(() => require.resolve(other), { code: "MODULE_NOT_FOUND" });
      }
      if (hasBaseline) {
        // Every baseline entry must survive unchanged; new keys (subpaths, optional peers) are allowed.
        const assertPreserved = (current, previous, path) => {
          if (previous === null || typeof previous !== "object" || Array.isArray(previous)) {
            assert.deepEqual(current, previous, path);
            return;
          }
          for (const key of Object.keys(previous)) {
            assertPreserved(current?.[key], previous[key], path + "." + key);
          }
        };
        const previousPackage = require("korean-account-baseline/package.json");
        for (const field of ["exports", "typesVersions", "engines", "peerDependencies", "peerDependenciesMeta", "sideEffects"]) {
          assertPreserved(currentPackage[field], previousPackage[field], field);
        }
      }
    `;
    writeFileSync(join(cwd, "runtime.mjs"), checks);
    run(process.execPath, ["runtime.mjs"], cwd);

    if (runtimeOnly) {
      console.log(`✓ packed consumer: ${peer} (ESM, CJS; Node ${process.versions.node})`);
      continue;
    }

    // TypeScript deduplicates packages with identical name/version pairs, so a baseline of the
    // same version gets its own identity.
    if (hasBaseline) {
      const manifest = join(cwd, "node_modules/korean-account-baseline/package.json");
      const previous = JSON.parse(readFileSync(manifest, "utf8"));
      writeFileSync(
        manifest,
        JSON.stringify({ ...previous, version: `${BASELINE_VERSION}-baseline` }),
      );
    }

    const types = [
      `
        import { createDetector, detect, detectBest, type DetectOptions, kb, shinhan } from "korean-account";
        const scoped = createDetector([kb, shinhan]).detectBest("110-123-456789");
        export const id: "kb" | "shinhan" | undefined = scoped?.institution.id;
        export const isHigh: boolean = detectBest("110")?.confidence === "high";
        export const options: DetectOptions = { include: ["kb"], limit: 3 };
        export const share: number | undefined = detect("110", options)[0]?.share;
      `,
      ...(hasBaseline
        ? entries.map(
            (entry, index) => `
              import * as current${index} from "korean-account${entry}";
              import * as previous${index} from "korean-account-baseline${entry}";
              export const dropIn${index}: typeof previous${index} = current${index};
            `,
          )
        : []),
    ].join("\n");
    writeFileSync(
      join(cwd, "inference.mts"),
      `
        import type { DetectionPayload, InstitutionId } from "korean-account";
        import type { StandardSchemaV1 } from "korean-account/standard-schema";
        import * as standard from "korean-account/standard-schema";
        ${EQUAL_TYPE}
        export const standardChecks: [
          Equal<StandardSchemaV1.InferInput<typeof standard.accountSchema>, string>,
          Equal<
            StandardSchemaV1.InferOutput<typeof standard.detectionSchema>,
            DetectionPayload<InstitutionId>
          >,
        ] = [true, true];
        ${adapter ? INFERENCE_CHECKS[adapter] : ""}
      `,
    );
    for (const extension of ["mts", "cts"]) {
      writeFileSync(join(cwd, `consumer.${extension}`), types);
      writeFileSync(
        join(cwd, `current.${extension}`),
        entries
          .map((entry, index) => `export * as entry${index} from "korean-account${entry}";`)
          .join("\n"),
      );
    }
    for (const [module, resolution] of [
      ["Node16", "Node16"],
      ["NodeNext", "NodeNext"],
      [legacyEsm ? "ESNext" : "Preserve", "Bundler"],
    ]) {
      writeFileSync(
        join(cwd, "tsconfig.json"),
        JSON.stringify({
          compilerOptions: {
            strict: true,
            noEmit: true,
            // ArkType recommends skipLibCheck; its own declarations produce
            // errors on TS 5.1. Preserve that existing ESM consumer setup.
            // All modern compiler cases still check dependencies strictly.
            skipLibCheck: legacyEsm,
            target: "ES2022",
            lib: ["ES2023", "DOM"],
            types: adapter === "arktype" ? ["node"] : [],
            module,
            moduleResolution: resolution,
          },
          include: legacyEsm
            ? ["consumer.mts", "inference.mts"]
            : ["consumer.mts", "consumer.cts", "inference.mts"],
        }),
      );
      run("npm", ["exec", "--", "tsc", "--project", "tsconfig.json"], cwd);
    }
    console.log(
      `✓ packed consumer: ${peer} (ESM, CJS runtime; ${legacyEsm ? "TS 5.1 ESM types" : "ESM/CJS types"}, Node16, NodeNext, Bundler${hasBaseline ? `; drop-in for ${BASELINE_VERSION}` : ""})`,
    );
  }
} finally {
  rmSync(resolve(temp), { recursive: true, force: true });
}

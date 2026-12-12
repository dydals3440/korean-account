// Check the exact single-package release plan and tarball downloaded by the Linux runner.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import pkg from "../package.json" with { type: "json" };

const dir = process.argv[2];
const { name, version } = pkg;
const path = `packages/${name}-${version}.tgz`;
const tarball = join(dir, path);
const integrity = "sha256-" + createHash("sha256").update(readFileSync(tarball)).digest("base64");
const release = { kind: "publish", name, version, access: "public", tag: "latest" };
const plan = JSON.parse(readFileSync(join(dir, "publish-plan.json"), "utf8"));
assert.deepEqual(plan, { version: 1, plan: [[{ ...release, tarball: { path, integrity } }]] });

const manifest = JSON.parse(execFileSync("tar", ["-xOf", tarball, "package/package.json"]));
assert.equal(manifest.name, name);
assert.equal(manifest.version, version);
assert.deepEqual(manifest.publishConfig, pkg.publishConfig);

const entries = execFileSync("tar", ["-tzf", tarball], { encoding: "utf8" }).trimEnd().split("\n");
const files = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--ignore-scripts", "--json"]));
const [pack] = Object.values(files);
assert.deepEqual(entries.toSorted(), pack.files.map((file) => `package/${file.path}`).toSorted());
console.error(`Verified ${name}@${version} (${entries.length} files, ${integrity})`);
console.log(tarball);

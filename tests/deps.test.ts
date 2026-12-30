// Keeps Next.js on the latest 14.2.x patch line (DEP-1, step 1).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

function patchOf(v: string): number {
  const m = /^14\.2\.(\d+)$/.exec(v);
  assert.ok(m, `expected an exact 14.2.x version, got ${v}`);
  return Number(m[1]);
}

test("next is pinned to 14.2.35 or a later 14.2 patch", () => {
  assert.ok(patchOf(pkg.dependencies.next) >= 35);
});

test("the lockfile and installed copy match package.json", () => {
  const lock = JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8"));
  assert.equal(lock.packages["node_modules/next"].version, pkg.dependencies.next);
  const installed = JSON.parse(fs.readFileSync(path.join(root, "node_modules/next/package.json"), "utf8"));
  assert.equal(installed.version, pkg.dependencies.next);
});

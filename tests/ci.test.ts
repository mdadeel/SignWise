// Keeps the CI workflow on a supported Node line with a read-only token (DEP-2, CI-1).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ci = fs.readFileSync(path.join(process.cwd(), ".github", "workflows", "ci.yml"), "utf8");

test("CI runs on Node 22", () => {
  assert.match(ci, /node-version:\s*22\b/);
});

test("CI token is read-only at workflow level", () => {
  assert.match(ci, /^permissions:\s*\n\s+contents:\s*read\s*$/m);
  assert.doesNotMatch(ci, /:\s*write\b/);
});

test("every action is pinned to a major tag or a commit SHA", () => {
  const uses = Array.from(ci.matchAll(/uses:\s*(\S+)/g)).map((m) => m[1]);
  assert.ok(uses.length > 0);
  for (const u of uses) {
    assert.match(u, /@(v\d+(\.\d+)*|[0-9a-f]{40})$/, `unpinned action: ${u}`);
  }
});

test("CI runs the unit tests", () => {
  assert.match(ci, /run:\s*npm test\b/);
});

test("CI lints, and the build no longer skips ESLint", () => {
  assert.match(ci, /run:\s*npm run lint\b/);
  const cfg = fs.readFileSync(path.join(process.cwd(), "next.config.mjs"), "utf8");
  assert.doesNotMatch(cfg, /ignoreDuringBuilds:\s*true/);
});

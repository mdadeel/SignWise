// Guards the README against broken local image links (DOC-1).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

test("every local image linked from README.md exists", () => {
  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  // Ignore HTML comments, which hold instructions rather than live links.
  const live = readme.replace(/<!--[\s\S]*?-->/g, "");
  const targets = Array.from(live.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)).map((m) => m[1]);
  const local = targets.filter((t) => !/^https?:\/\//.test(t));
  const missing = local.filter((t) => !fs.existsSync(path.join(root, t)));
  assert.deepEqual(missing, []);
});

test("README Node badge matches package.json engines", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  assert.equal(pkg.engines?.node, ">=22");
  assert.match(readme, /Node >=22/);
});

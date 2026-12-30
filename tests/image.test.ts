// Pure parts of the in-browser image shrinker (PERF-1). Canvas work runs only in
// the browser; these tests cover the sizing and the choice of what to upload.
import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_EDGE_PX, MAX_UPLOAD_BYTES, fitWithin, pickUpload } from "../lib/image";
import { MAX_IMAGE_BASE64_CHARS } from "../lib/validate";

test("fitWithin caps the long edge and keeps the aspect ratio", () => {
  assert.deepEqual(fitWithin(4000, 3000), { width: MAX_EDGE_PX, height: 1500 });
  assert.deepEqual(fitWithin(3000, 4000), { width: 1500, height: MAX_EDGE_PX });
  assert.deepEqual(fitWithin(800, 600), { width: 800, height: 600 }, "never upscales");
  assert.deepEqual(fitWithin(0, 600), { width: 0, height: 0 });
});

test("pickUpload prefers the smaller blob that fits", () => {
  const orig = { size: 2_000_000, tag: "orig" };
  const small = { size: 400_000, tag: "small" };
  assert.equal(pickUpload(orig, small)?.tag, "small");
  assert.equal(pickUpload({ size: 300_000, tag: "orig" }, small)?.tag, "orig");
  assert.equal(pickUpload(orig, null)?.tag, "orig", "undecodable file falls back to the original");
  assert.equal(pickUpload(null, small)?.tag, "small", "disallowed original type uses the JPEG");
  assert.equal(pickUpload({ size: MAX_UPLOAD_BYTES + 1 }, null), null);
});

test("the client upload cap fits the server's base64 cap", () => {
  assert.ok(Math.ceil(MAX_UPLOAD_BYTES / 3) * 4 <= MAX_IMAGE_BASE64_CHARS);
});

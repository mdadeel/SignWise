// Input checks for /api/analyze (SEC-1, TYPE-2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_IMAGE_BASE64_CHARS, MAX_TEXT_CHARS, validateAnalyzeBody } from "../lib/validate";

function status(body: unknown) {
  const r = validateAnalyzeBody(body);
  return r.ok ? 200 : r.status;
}

test("rejects non-object bodies", () => {
  for (const b of [null, 5, "text", [], true]) assert.equal(status(b), 400, JSON.stringify(b));
});

test("rejects non-string fields with 400 instead of throwing", () => {
  assert.equal(status({ text: 5 }), 400);
  assert.equal(status({ text: { a: 1 } }), 400);
  assert.equal(status({ imageBase64: 123, imageMime: "image/png" }), 400);
  assert.equal(status({ text: "hi", imageMime: ["image/png"] }), 400);
  assert.equal(status({ text: "hi", docType: 7 }), 400);
});

test("requires text or an image", () => {
  assert.equal(status({}), 400);
  assert.equal(status({ text: "   " }), 400);
});

test("caps text length", () => {
  assert.equal(status({ text: "ক".repeat(MAX_TEXT_CHARS) }), 200);
  assert.equal(status({ text: "a".repeat(MAX_TEXT_CHARS + 1) }), 413);
});

test("caps image size", () => {
  const big = "A".repeat(MAX_IMAGE_BASE64_CHARS + 4);
  assert.equal(status({ imageBase64: big, imageMime: "image/jpeg" }), 413);
});

test("allows only image MIME types Gemini reads", () => {
  for (const m of ["image/jpeg", "image/png", "image/webp", "image/heic", "IMAGE/PNG"]) {
    assert.equal(status({ imageBase64: "AAAA", imageMime: m }), 200, m);
  }
  for (const m of ["text/html", "application/pdf", "image/svg+xml", "image/gif"]) {
    assert.equal(status({ imageBase64: "AAAA", imageMime: m }), 400, m);
  }
});

test("rejects image data that is not base64", () => {
  assert.equal(status({ imageBase64: "<script>", imageMime: "image/png" }), 400);
});

test("keeps the old defaults for docType and image type", () => {
  const r = validateAnalyzeBody({ imageBase64: "AAAA", docType: "anything" });
  assert.ok(r.ok);
  assert.equal(r.value.docType, "job_offer");
  assert.equal(r.value.imageMime, "image/jpeg");
  const rental = validateAnalyzeBody({ text: "  ভাড়া  ", docType: "rental" });
  assert.ok(rental.ok);
  assert.equal(rental.value.docType, "rental");
  assert.equal(rental.value.text, "ভাড়া");
});

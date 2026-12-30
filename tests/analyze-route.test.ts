// Exercises the real route handler with no API key and no database, so no
// request can leave the machine: analyzeDocument throws before any network call.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";

before(() => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.MONGODB_URI;
});

async function post(body: string, headers: Record<string, string> = {}) {
  const { POST } = await import("../app/api/analyze/route");
  const req = new NextRequest("http://localhost/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body
  });
  const res = await POST(req);
  return { status: res.status, json: (await res.json()) as Record<string, unknown> };
}

test("non-string text returns 400, not 500", async () => {
  const r = await post(JSON.stringify({ text: 5 }));
  assert.equal(r.status, 400);
  assert.equal(r.json.ok, false);
});

test("disallowed image type returns 400", async () => {
  const r = await post(JSON.stringify({ imageBase64: "AAAA", imageMime: "text/html" }));
  assert.equal(r.status, 400);
  assert.equal(r.json.code, "BAD_IMAGE_TYPE");
});

test("invalid JSON returns 400", async () => {
  const r = await post("{not json");
  assert.equal(r.status, 400);
});

test("declared oversize body returns 413 before parsing", async () => {
  const r = await post("{}", { "content-length": String(10_000_000) });
  assert.equal(r.status, 413);
});

test("upstream failure returns a fixed message without internal details", async () => {
  const orig = console.error;
  console.error = () => {};
  try {
    const r = await post(JSON.stringify({ text: "Test offer text" }));
    assert.equal(r.status, 502);
    assert.equal(r.json.code, "GEMINI_FAILED");
    assert.doesNotMatch(String(r.json.error_bn), /GEMINI_API_KEY|aistudio/);
  } finally {
    console.error = orig;
  }
});

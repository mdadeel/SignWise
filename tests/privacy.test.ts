// Masking after extraction and honest privacy copy (SEC-2, SEC-3, DOC-2, TEST-1).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { extractWalletNumbers, maskIdentifier, maskNid, maskPassports, maskPhone11 } from "../lib/mask";
import { redactResult } from "../lib/privacy";
import type { AnalysisResult } from "../lib/types";

const NID = "1234567890123";
const PASSPORT = "EB1234567";
const WALLET = "01712345678";

function sample(): AnalysisResult {
  return {
    id: "abcd1234",
    doc_type: "job_offer",
    risk: { level: "high", summary_bn: "", counts: { HIGH: 1, MEDIUM: 0, LOW: 0 } },
    flags: [{ rule_id: "R01", severity: "HIGH", title_bn: "", reason_bn: "", fix_hint_bn: "", quote: `NID ${NID} বিকাশ ${WALLET}` }],
    ai_notes: [],
    fields: {
      raw_text: `Passport ${PASSPORT} NID ${NID} বিকাশ ${WALLET}`,
      quotes: { passport_clause: `পাসপোর্ট ${PASSPORT} জমা দিন` },
      payment_accounts: [{ number: WALLET, channel: "bKash", type: "personal" }]
    } as unknown as AnalysisResult["fields"],
    raw_text_display: "",
    checklist: [],
    questions: [],
    known_flags: [{ identifier: WALLET, kind: "wallet", count: 2 }],
    created_at: "2026-01-01T00:00:00.000Z"
  };
}

test("mask helpers hide IDs and partly hide phones", () => {
  assert.equal(maskNid(`x ${NID} y`), "x 12••••••23 y");
  assert.equal(maskNid(WALLET), WALLET, "11-digit phones are not NIDs");
  assert.equal(maskPassports(`P ${PASSPORT}`), "P EB•••••••");
  assert.equal(maskPhone11(WALLET), "017••••78");
  assert.equal(maskIdentifier(WALLET), "017••••78");
  assert.equal(maskIdentifier("RL-1234"), "RL-1234");
  assert.deepEqual(extractWalletNumbers("017-1234-5678 and 01712345678"), [WALLET]);
});

test("redactResult masks transcription, quotes, flags and identifiers", () => {
  const out = JSON.stringify(redactResult(sample()));
  assert.ok(!out.includes(NID), "NID leaked");
  assert.ok(!out.includes(PASSPORT), "passport leaked");
  const r = redactResult(sample());
  assert.equal(r.fields.raw_text, "");
  assert.equal(r.known_flags[0].identifier, "017••••78");
  assert.equal(r.fields.payment_accounts[0].number, "017••••78");
  assert.equal(r.known_flags[0].count, 2);
});

test("redactResult is idempotent and does not mutate its input", () => {
  const input = sample();
  const once = redactResult(input);
  assert.deepEqual(redactResult(once), once);
  assert.equal(input.known_flags[0].identifier, WALLET);
});

test("UI renders known-flag identifiers through maskIdentifier", () => {
  for (const f of ["app/components/ResultView.tsx", "app/evidence/page.tsx"]) {
    const src = fs.readFileSync(path.join(process.cwd(), f), "utf8");
    assert.match(src, /maskIdentifier\(k\.identifier\)/, f);
    assert.doesNotMatch(src, /\{k\.identifier\}/, f);
  }
});

test("footer no longer claims that nothing is stored", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "app/page.tsx"), "utf8");
  assert.doesNotMatch(src, /ডিফল্টভাবে সংরক্ষণ করা হয় না/);
  assert.match(src, /Google Gemini/);
});

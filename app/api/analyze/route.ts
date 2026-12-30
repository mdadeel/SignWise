// POST /api/analyze — one request, one analysis. Owner: Adeel.
// Pasted text is masked before the model call; photos go to Gemini as they are,
// so the result is masked again before it is cached or returned. Repeat scans
// hit the cache and cost no API calls.

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { analyzeDocument } from "@/lib/gemini";
import { normalizeExtraction } from "@/lib/normalize";
import { runRules, scoreFlags } from "@/lib/rules";
import { getChecklist, getQuestions } from "@/lib/content";
import { getCache, putCache, lookupKnownFlags, recordFlags } from "@/lib/db";
import { extractWalletNumbers, maskForDisplay, maskNid, maskPassports } from "@/lib/mask";
import { redactResult } from "@/lib/privacy";
import { MAX_BODY_BYTES, validateAnalyzeBody } from "@/lib/validate";
import type { AnalysisResult } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function bad(message_bn: string, status = 400, code?: string) {
  return NextResponse.json({ ok: false, error_bn: message_bn, ...(code ? { code } : {}) }, { status });
}

/** Returns the analysis JSON, or an error response when input or Gemini fails. */
export async function POST(req: NextRequest) {
  // Refuse oversized bodies before reading them.
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) {
    return bad("অনুরোধটি অনেক বড়। ছোট ছবি বা কম লেখা দিন।", 413, "BODY_TOO_LARGE");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return bad("অনুরোধ পড়া যায়নি। আবার চেষ্টা করুন।", 400, "BAD_JSON");
  }

  const checked = validateAnalyzeBody(body);
  if (!checked.ok) return bad(checked.error_bn, checked.status, checked.code);
  const { docType, text, imageBase64, imageMime } = checked.value;

  // 1. Mask IDs before anything leaves the server.
  const safeText = text ? maskNid(maskPassports(text)) : "";

  // 2. Cache by document hash; a hit skips the model entirely.
  const hashInput = `${docType}|${safeText}|${imageBase64 ? crypto.createHash("sha256").update(imageBase64).digest("hex") : ""}`;
  const docHash = crypto.createHash("sha256").update(hashInput).digest("hex");

  const cached = await getCache(docHash);
  if (cached) {
    // Entries cached before masking was added are masked on the way out too.
    const prev = redactResult(cached.analysis as AnalysisResult);
    return NextResponse.json({ ok: true, cached: true, analysis: { ...prev, cached: true } });
  }

  // 3. Extract once with Gemini, then normalize the JSON.
  let extraction: unknown;
  try {
    extraction = await analyzeDocument({
      docType,
      text: safeText || undefined,
      imageBase64,
      imageMime
    });
  } catch (err) {
    // Upstream errors can carry quota or model details; keep them in the server log.
    console.error("[analyze] Gemini extraction failed", err);
    return bad("বিশ্লেষণ করা যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করুন।", 502, "GEMINI_FAILED");
  }

  const fields = normalizeExtraction(extraction, safeText);
  const rawText = fields.raw_text || safeText;

  // 4. Rules decide the risk; every flag quotes its source line.
  const flags = runRules({ docType, fields, rawText });
  const risk = scoreFlags(flags);

  // 5. Look up prior reports and assemble the response.
  const wallets = extractWalletNumbers(rawText);
  const identifiers: string[] = [...wallets, ...(fields.agency_license_no ? [fields.agency_license_no.toUpperCase()] : [])];
  const known_flags = await lookupKnownFlags(identifiers);

  // 6. Mask IDs in transcription, quotes and identifiers before caching or replying.
  const result: AnalysisResult = redactResult({
    id: docHash.slice(0, 8),
    doc_type: docType,
    risk,
    flags,
    ai_notes: fields.bangla_notes,
    fields,
    raw_text_display: maskForDisplay(rawText),
    checklist: getChecklist(docType),
    questions: getQuestions(docType),
    known_flags,
    created_at: new Date().toISOString()
  });

  // 7. Cache the result; record identifiers only for HIGH risk.
  await putCache(docHash, result);
  if (risk.level === "high") {
    await recordFlags([
      ...wallets.map((w) => ({ value: w, kind: "wallet" as const })),
      ...(fields.agency_license_no ? [{ value: fields.agency_license_no.toUpperCase(), kind: "license" as const }] : [])
    ]);
  }

  return NextResponse.json({ ok: true, cached: false, analysis: result });
}

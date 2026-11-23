// ============================================================
// POST /api/analyze — the whole pipeline in one endpoint.
// Owner: Adeel.
//
// text/image -> mask NID+passport -> cache lookup (0 API cost on hit)
// -> Gemini multimodal extraction -> normalize -> RULES -> score
// -> checklist + questions -> known-flag lookup -> cache write
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { analyzeDocument } from "@/lib/gemini";
import { normalizeExtraction } from "@/lib/normalize";
import { runRules, scoreFlags } from "@/lib/rules";
import { getChecklist, getQuestions } from "@/lib/content";
import { getCache, putCache, lookupKnownFlags, recordFlags } from "@/lib/db";
import { extractWalletNumbers, maskForDisplay, maskNid, maskPassports } from "@/lib/mask";
import type { AnalysisResult, DocType } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function bad(message_bn: string, status = 400) {
  return NextResponse.json({ ok: false, error_bn: message_bn }, { status });
}

export async function POST(req: NextRequest) {
  let body: { docType?: string; text?: string; imageBase64?: string; imageMime?: string };
  try {
    body = await req.json();
  } catch {
    return bad("অনুরোধ পড়া যায়নি। আবার চেষ্টা করুন।");
  }

  const docType: DocType = body.docType === "rental" ? "rental" : "job_offer";
  const text = (body.text ?? "").trim();
  const imageBase64 = body.imageBase64;
  const imageMime = body.imageMime;

  if (!text && !imageBase64) {
    return bad("লেখা পেস্ট করুন বা ডকুমেন্টের ছবি দিন।");
  }

  // Privacy: NIDs and passport numbers never reach the model.
  const safeText = text ? maskNid(maskPassports(text)) : "";

  // Cache key: same document + same type = same answer, 0 API calls.
  const hashInput = `${docType}|${safeText}|${imageBase64 ? crypto.createHash("sha256").update(imageBase64).digest("hex") : ""}`;
  const docHash = crypto.createHash("sha256").update(hashInput).digest("hex");

  const cached = await getCache(docHash);
  if (cached) {
    const prev = cached.analysis as AnalysisResult;
    return NextResponse.json({ ok: true, cached: true, analysis: { ...prev, cached: true } });
  }

  // 1) LLM extraction (single multimodal call)
  let extraction: unknown;
  try {
    extraction = await analyzeDocument({
      docType,
      text: safeText || undefined,
      imageBase64,
      imageMime
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return bad(`বিশ্লেষণ করা যায়নি: ${msg}`, 502);
  }

  // 2) Normalize -> guaranteed shape
  const fields = normalizeExtraction(extraction, safeText);
  const rawText = fields.raw_text || safeText;

  // 3) Rules make the final call
  const flags = runRules({ docType, fields, rawText });
  const risk = scoreFlags(flags);

  // 4) Known-flag lookup (same wallet/license reported before)
  const wallets = extractWalletNumbers(rawText);
  const identifiers: string[] = [...wallets, ...(fields.agency_license_no ? [fields.agency_license_no.toUpperCase()] : [])];
  const known_flags = await lookupKnownFlags(identifiers);

  const result: AnalysisResult = {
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
  };

  // 5) Cache + (only for HIGH risk) record identifiers for future users
  await putCache(docHash, result);
  if (risk.level === "high") {
    await recordFlags([
      ...wallets.map((w) => ({ value: w, kind: "wallet" as const })),
      ...(fields.agency_license_no ? [{ value: fields.agency_license_no.toUpperCase(), kind: "license" as const }] : [])
    ]);
  }

  return NextResponse.json({ ok: true, cached: false, analysis: result });
}

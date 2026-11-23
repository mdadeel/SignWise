// POST /api/analyze — one request, one analysis. Owner: Adeel.
// We mask first, then cache, so private numbers never reach the model and
// repeat scans cost no API calls.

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

/** Returns the analysis JSON, or an error response when input or Gemini fails. */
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

  // 1. Mask IDs before anything leaves the server.
  const safeText = text ? maskNid(maskPassports(text)) : "";

  // 2. Cache by document hash; a hit skips the model entirely.
  const hashInput = `${docType}|${safeText}|${imageBase64 ? crypto.createHash("sha256").update(imageBase64).digest("hex") : ""}`;
  const docHash = crypto.createHash("sha256").update(hashInput).digest("hex");

  const cached = await getCache(docHash);
  if (cached) {
    const prev = cached.analysis as AnalysisResult;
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
    const msg = err instanceof Error ? err.message : String(err);
    return bad(`বিশ্লেষণ করা যায়নি: ${msg}`, 502);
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

  // 6. Cache the result; record identifiers only for HIGH risk.
  await putCache(docHash, result);
  if (risk.level === "high") {
    await recordFlags([
      ...wallets.map((w) => ({ value: w, kind: "wallet" as const })),
      ...(fields.agency_license_no ? [{ value: fields.agency_license_no.toUpperCase(), kind: "license" as const }] : [])
    ]);
  }

  return NextResponse.json({ ok: true, cached: false, analysis: result });
}

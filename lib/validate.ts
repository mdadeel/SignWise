// Cheap request checks for /api/analyze. They run before hashing, caching or
// any Gemini call, so a malformed or oversized body costs no quota (SEC-1).

import type { DocType } from "./types";

/** Longest pasted text we accept, in characters. Real offers are far shorter. */
export const MAX_TEXT_CHARS = 20_000;
/** Longest base64 image string we accept (about 3.4 MB decoded). */
export const MAX_IMAGE_BASE64_CHARS = 4_600_000;
/** Largest request body we read at all, in bytes; a little above the image cap. */
export const MAX_BODY_BYTES = 4_800_000;
/** Image types Gemini reads that phones and browsers commonly produce. */
export const ALLOWED_IMAGE_MIME = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"] as const;

export interface AnalyzeRequest {
  docType: DocType;
  text: string;
  imageBase64?: string;
  imageMime?: string;
}

export type ValidationResult =
  | { ok: true; value: AnalyzeRequest }
  | { ok: false; status: 400 | 413; code: string; error_bn: string };

function fail(status: 400 | 413, code: string, error_bn: string): ValidationResult {
  return { ok: false, status, code, error_bn };
}

function isOptionalString(v: unknown): v is string | undefined | null {
  return v === undefined || v === null || typeof v === "string";
}

/** Returns the checked request, or the status and Bangla message to send back. */
export function validateAnalyzeBody(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return fail(400, "BAD_BODY", "অনুরোধ পড়া যায়নি। আবার চেষ্টা করুন।");
  }
  const b = body as Record<string, unknown>;

  if (!isOptionalString(b.docType) || !isOptionalString(b.text) || !isOptionalString(b.imageBase64) || !isOptionalString(b.imageMime)) {
    return fail(400, "BAD_FIELD_TYPE", "অনুরোধের তথ্য সঠিক নয়। পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।");
  }

  const docType: DocType = b.docType === "rental" ? "rental" : "job_offer";
  const text = (b.text ?? "").trim();
  const imageBase64 = b.imageBase64 || undefined;
  const imageMime = b.imageMime || undefined;

  if (!text && !imageBase64) {
    return fail(400, "EMPTY", "লেখা পেস্ট করুন বা ডকুমেন্টের ছবি দিন।");
  }

  if (text.length > MAX_TEXT_CHARS) {
    return fail(413, "TEXT_TOO_LONG", "লেখাটি অনেক বড়। সর্বোচ্চ ২০,০০০ অক্ষর পর্যন্ত পেস্ট করুন।");
  }

  if (imageBase64) {
    if (imageBase64.length > MAX_IMAGE_BASE64_CHARS) {
      return fail(413, "IMAGE_TOO_LARGE", "ছবিটি অনেক বড়। ৩ মেগাবাইটের কম সাইজের ছবি দিন।");
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) {
      return fail(400, "BAD_IMAGE", "ছবিটি পড়া যায়নি। অন্য একটি ছবি দিন।");
    }
    // An image without a type keeps the old default of JPEG.
    const mime = (imageMime ?? "image/jpeg").toLowerCase();
    if (!(ALLOWED_IMAGE_MIME as readonly string[]).includes(mime)) {
      return fail(400, "BAD_IMAGE_TYPE", "শুধু JPG, PNG, WEBP বা HEIC ছবি দিন।");
    }
    return { ok: true, value: { docType, text, imageBase64, imageMime: mime } };
  }

  return { ok: true, value: { docType, text } };
}

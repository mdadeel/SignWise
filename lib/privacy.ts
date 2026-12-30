// Masks what leaves the rule engine. Rules run on the unmasked text (they need
// wallet numbers, and image text only exists after Gemini reads the photo), then
// this runs before the result is cached or sent to the browser (SEC-2, SEC-3).

import { maskIdentifier, maskNid, maskPassports } from "./mask";
import type { AnalysisResult } from "./types";

/** Returns text with NID and passport numbers masked. */
export function maskIds(text: string): string {
  return maskNid(maskPassports(text));
}

/** Returns a copy of the result that is safe to cache and return to the client. */
export function redactResult(result: AnalysisResult): AnalysisResult {
  const quotes: Record<string, string> = {};
  for (const [k, v] of Object.entries(result.fields.quotes ?? {})) {
    quotes[k] = typeof v === "string" ? maskIds(v) : v;
  }
  return {
    ...result,
    // raw_text_display already carries the masked text for display.
    fields: {
      ...result.fields,
      raw_text: "",
      quotes,
      payment_accounts: (result.fields.payment_accounts ?? []).map((a) => ({ ...a, number: maskIdentifier(a.number) }))
    },
    flags: result.flags.map((f) => (f.quote ? { ...f, quote: maskIds(f.quote) } : f)),
    known_flags: result.known_flags.map((k) => ({ ...k, identifier: maskIdentifier(k.identifier) }))
  };
}

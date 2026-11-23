// ============================================================
// Gemini extraction pipeline — ONE multimodal call per document:
// photo/pasted text -> transcription -> structured JSON.
// Owner: Adeel.
//
// Free-tier notes:
// - Default model gemini-2.5-flash-lite (largest free daily quota).
// - Every successful analysis is cached by text hash (lib/db.ts),
//   so re-scanning the same document costs 0 API calls.
// - Structured output (responseSchema) keeps the JSON shape stable.
// ============================================================

import { GoogleGenAI, Type } from "@google/genai";
import type { DocType } from "./types";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";

export interface AnalyzeInput {
  docType: DocType;
  text?: string;
  imageBase64?: string;
  imageMime?: string;
}

const SYSTEM_INSTRUCTION = `You are SignWise, a document-checking assistant for Bangladeshi workers and tenants.
Your ONLY job is to read a document and return JSON — no commentary.

Rules:
1. Transcribe ALL readable text verbatim into "raw_text" (Bangla stays Bangla, English stays English).
   If the input is an image, this transcription is your most important output.
2. Fill every other field from the text. Use "" for missing strings, 0 for missing numbers,
   [] for missing lists, false for unknown booleans. NEVER invent values.
3. "quotes" must contain EXACT substrings copied from the original text for each field you filled.
   A quote is the full line the value came from. Never paraphrase quotes.
4. For rental agreements, put the monthly rent in salary_amount / salary_currency / salary_period
   (salary_period = "month"), the landlord/owner in employer_name, and the tenant-facing address
   in employer_address.
5. "contract_reference" = true only if a written contract/agreement (চুক্তি, চুক্তিপত্র, contract,
   agreement) is mentioned in the text.
6. "passport_clause": "none" unless the text says the passport will be deposited/kept/surrendered
   (জমা, রেখে দেওয়া, surrender).
7. "bangla_notes": 1-3 very short plain-Bangla observations a non-technical person can understand.
   No legal verdicts, no advice — only what the document says.
8. doc_type: return the type given by the user input.`;

const S = Type;

const string_ = () => ({ type: S.STRING });
const number_ = () => ({ type: S.NUMBER });

const extractionSchema = {
  type: S.OBJECT,
  properties: {
    doc_type: string_(),
    raw_text: string_(),
    employer_name: string_(),
    employer_address: string_(),
    agency_name: string_(),
    agency_license_no: string_(),
    destination_country: string_(),
    job_title: string_(),
    salary_amount: number_(),
    salary_currency: string_(),
    salary_period: string_(),
    fees: {
      type: S.ARRAY,
      items: {
        type: S.OBJECT,
        properties: {
          item: string_(),
          amount: number_(),
          payee: string_(),
          payee_type: string_(),
          payment_channel: string_(),
          timing: string_()
        },
        required: ["item", "amount", "payee", "payee_type", "payment_channel", "timing"]
      }
    },
    payment_accounts: {
      type: S.ARRAY,
      items: {
        type: S.OBJECT,
        properties: {
          number: string_(),
          channel: string_(),
          type: string_()
        },
        required: ["number", "channel", "type"]
      }
    },
    passport_clause: string_(),
    penalties: {
      type: S.ARRAY,
      items: {
        type: S.OBJECT,
        properties: {
          description: string_(),
          amount: number_(),
          condition: string_()
        },
        required: ["description", "amount", "condition"]
      }
    },
    notice_period_days: number_(),
    working_hours: string_(),
    who_pays: {
      type: S.ARRAY,
      items: {
        type: S.OBJECT,
        properties: { item: string_(), payer: string_() },
        required: ["item", "payer"]
      }
    },
    deadline_pressure: { type: S.BOOLEAN },
    contract_reference: { type: S.BOOLEAN },
    quotes: {
      type: S.OBJECT,
      properties: {
        employer_name: string_(),
        salary: string_(),
        fees: string_(),
        passport_clause: string_(),
        penalties: string_(),
        notice_period: string_(),
        working_hours: string_(),
        other: string_()
      },
      required: ["employer_name", "salary", "fees", "passport_clause", "penalties", "notice_period", "working_hours", "other"]
    },
    bangla_notes: { type: S.ARRAY, items: { type: S.STRING } }
  },
  required: ["doc_type", "raw_text", "employer_name", "agency_name", "agency_license_no", "salary_amount", "fees", "payment_accounts", "passport_clause", "penalties", "notice_period_days", "who_pays", "deadline_pressure", "contract_reference", "quotes", "bangla_notes"]
} as const;

function stripFences(text: string): string {
  const t = text.trim();
  if (t.startsWith("```")) return t.replace(/^```(json)?\s*/i, "").replace(/```\s*$/, "").trim();
  return t;
}

export async function analyzeDocument(input: AnalyzeInput): Promise<unknown> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing. Copy .env.example to .env.local and add a key from aistudio.google.com/apikey");
  }
  if (!input.text && !input.imageBase64) {
    throw new Error("Nothing to analyze: send text or an image.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  if (input.imageBase64) {
    parts.push({ inlineData: { mimeType: input.imageMime || "image/jpeg", data: input.imageBase64 } });
  }
  if (input.text) {
    parts.push({ text: input.text });
  }
  parts.push({
    text:
      `Document type (user selected): ${input.docType === "rental" ? "rental agreement (বাসা ভাড়ার চুক্তি)" : "overseas job offer (বিদেশি চাকরির অফার)"}. ` +
      `Read the document above and return ONLY the JSON object for this document.`
  });

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: extractionSchema,
      temperature: 0.1
    }
  });

  const text = response.text ?? "";
  if (!text) throw new Error("Model returned an empty response. Try a clearer photo or longer text.");

  return JSON.parse(stripFences(text));
}

// ============================================================
// Normalizer — turns whatever JSON the LLM returned into a
// guaranteed ExtractedFields shape. NEVER trust the model output
// directly; rules depend on this shape being correct.
// Owner: Adeel.
// ============================================================

import type { ExtractedFields, FeeItem, PaymentAccount, PenaltyItem, WhoPaysItem } from "./types";

const s = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const n = (v: unknown): number => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const parsed = parseFloat(String(v ?? "").replace(/[^\d.\-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};
const b = (v: unknown): boolean => v === true || v === "true";
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

const PAYEE_TYPES = ["agency", "employer", "personal_wallet", "unknown"] as const;
const TIMINGS = ["before_contract", "after_visa", "on_arrival", "other"] as const;
const PASSPORT = ["none", "surrender", "kept_by_recruiter", "other"] as const;

function normPayeeType(v: string): FeeItem["payee_type"] {
  const t = v.toLowerCase();
  if (/(wallet|personal|ব্যক্তিগত|bkash|nagad|rocket|বিকাশ|নগদ|রকেট)/.test(t)) return "personal_wallet";
  if (PAYEE_TYPES.includes(t as FeeItem["payee_type"])) return t as FeeItem["payee_type"];
  return "unknown";
}

function normTiming(v: string): FeeItem["timing"] {
  const t = v.toLowerCase();
  if (TIMINGS.includes(t as FeeItem["timing"])) return t as FeeItem["timing"];
  if (/(before|আগে|অগ্রিম|advance|আগেই)/.test(t)) return "before_contract";
  if (/(visa|ভিসা)/.test(t)) return "after_visa";
  if (/(arrival|পৌঁছ|পৌঁছানো)/.test(t)) return "on_arrival";
  return "other";
}

function normPassport(v: string): ExtractedFields["passport_clause"] {
  const t = v.toLowerCase();
  if (PASSPORT.includes(t as ExtractedFields["passport_clause"])) return t as ExtractedFields["passport_clause"];
  if (!t) return "none";
  if (/(surrender|জমা|রেখে|kept|নেয়)/.test(t)) return "kept_by_recruiter";
  return "other";
}

function normChannel(v: string): string {
  const t = v.toLowerCase();
  if (/bkash|বিকাশ/.test(t)) return "bKash";
  if (/nagad|নগদ/.test(t)) return "Nagad";
  if (/rocket|রকেট/.test(t)) return "Rocket";
  if (/bank|ব্যাংক/.test(t)) return "bank";
  if (/cash|নগদ টাকা|নগদে/.test(t) && !/nagad/.test(t)) return "cash";
  return v.trim() || "unknown";
}

function normCurrency(v: string): string {
  const t = v.toLowerCase();
  if (/aed|dirham|দিরহাম/.test(t)) return "AED";
  if (/sar|riyal|রিয়াল/.test(t)) return "SAR";
  if (/qar/.test(t)) return "QAR";
  if (/kwd/.test(t)) return "KWD";
  if (/omr/.test(t)) return "OMR";
  if (/myr|ringgit|রিঙ্গিত/.test(t)) return "MYR";
  if (/sgd/.test(t)) return "SGD";
  if (/usd|\$|dollar/.test(t)) return "USD";
  if (/bdt|taka|টাকা|৳/.test(t)) return "BDT";
  return v.trim().toUpperCase() || "unknown";
}

/** Convert salary to monthly figure so rules can compare against tables. */
function monthlySalary(amount: number, period: string): number {
  if (!amount) return 0;
  const p = period.toLowerCase();
  if (/month|মাস/.test(p)) return amount;
  if (/day|দিন/.test(p)) return amount * 26;
  if (/year|বছর/.test(p)) return Math.round(amount / 12);
  if (/week|সপ্তাহ/.test(p)) return amount * 4;
  if (/hour|ঘণ্টা/.test(p)) return Math.round(amount * 8 * 26);
  return amount; // no period given -> assume monthly
}

export function normalizeExtraction(e: unknown, fallbackRawText = ""): ExtractedFields {
  const raw = (e ?? {}) as Record<string, unknown>;
  const quotesRaw = (raw.quotes ?? {}) as Record<string, unknown>;
  const quotes: Record<string, string> = {};
  for (const [k, v] of Object.entries(quotesRaw)) if (typeof v === "string" && v.trim()) quotes[k] = v.trim();

  const fees = arr<Record<string, unknown>>(raw.fees).map<FeeItem>((f) => ({
    item: s(f.item),
    amount: n(f.amount),
    payee: s(f.payee),
    payee_type: normPayeeType(s(f.payee_type)),
    payment_channel: normChannel(s(f.payment_channel)),
    timing: normTiming(s(f.timing))
  }));

  const payment_accounts = arr<Record<string, unknown>>(raw.payment_accounts).map<PaymentAccount>((a) => ({
    number: s(a.number),
    channel: normChannel(s(a.channel)),
    type: (["personal", "business"].includes(s(a.type).toLowerCase())
      ? s(a.type).toLowerCase()
      : "unknown") as PaymentAccount["type"]
  }));

  const penalties = arr<Record<string, unknown>>(raw.penalties).map<PenaltyItem>((p) => ({
    description: s(p.description),
    amount: n(p.amount),
    condition: s(p.condition)
  }));

  const who_pays = arr<Record<string, unknown>>(raw.who_pays).map<WhoPaysItem>((w) => ({
    item: s(w.item).toLowerCase(),
    payer: s(w.payer)
  }));

  const salary_amount = n(raw.salary_amount);
  const salary_period = s(raw.salary_period);

  return {
    doc_type: s(raw.doc_type) === "rental" ? "rental" : "job_offer",
    raw_text: s(raw.raw_text) || fallbackRawText,
    employer_name: s(raw.employer_name),
    employer_address: s(raw.employer_address),
    agency_name: s(raw.agency_name),
    agency_license_no: s(raw.agency_license_no),
    destination_country: s(raw.destination_country),
    job_title: s(raw.job_title),
    salary_amount,
    salary_currency: normCurrency(s(raw.salary_currency)),
    salary_period,
    salary_monthly: monthlySalary(salary_amount, salary_period),
    fees,
    payment_accounts,
    passport_clause: normPassport(s(raw.passport_clause)),
    penalties,
    notice_period_days: n(raw.notice_period_days),
    working_hours: s(raw.working_hours),
    who_pays,
    deadline_pressure: b(raw.deadline_pressure),
    contract_reference: b(raw.contract_reference),
    quotes,
    bangla_notes: arr<unknown>(raw.bangla_notes).map((x) => s(x)).filter(Boolean)
  };
}

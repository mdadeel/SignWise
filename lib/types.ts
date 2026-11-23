// ============================================================
// SignWise shared types — the contract between AI, rules and UI.
// Owner: Adeel. If you change a shape here, update normalize.ts
// and the responseSchema in gemini.ts in the same commit.
// ============================================================

export type DocType = "job_offer" | "rental";
export type Severity = "HIGH" | "MEDIUM" | "LOW";
export type RiskLevel = "high" | "medium" | "low";

/** One extracted fee/payment demand. */
export interface FeeItem {
  item: string;
  amount: number;
  payee: string;
  payee_type: "agency" | "employer" | "personal_wallet" | "unknown";
  payment_channel: string; // bKash | Nagad | Rocket | bank | cash | other
  timing: "before_contract" | "after_visa" | "on_arrival" | "other";
}

export interface PaymentAccount {
  number: string;
  channel: string;
  type: "personal" | "business" | "unknown";
}

export interface PenaltyItem {
  description: string;
  amount: number;
  condition: string;
}

export interface WhoPaysItem {
  item: string;
  payer: string;
}

/** Structured fields the LLM extracts (normalized — see lib/normalize.ts). */
export interface ExtractedFields {
  doc_type: string;
  raw_text: string;
  employer_name: string;
  employer_address: string;
  agency_name: string;
  agency_license_no: string;
  destination_country: string;
  job_title: string;
  salary_amount: number;
  salary_currency: string;
  salary_period: string;
  /** computed by normalize.ts (monthly). For rentals this is monthly rent. */
  salary_monthly: number;
  fees: FeeItem[];
  payment_accounts: PaymentAccount[];
  passport_clause: "none" | "surrender" | "kept_by_recruiter" | "other";
  penalties: PenaltyItem[];
  notice_period_days: number;
  working_hours: string;
  who_pays: WhoPaysItem[];
  deadline_pressure: boolean;
  contract_reference: boolean;
  /** exact source lines from the original text, keyed by field */
  quotes: Record<string, string>;
  bangla_notes: string[];
}

/** One red flag produced by the rule engine. */
export interface Flag {
  rule_id: string;
  severity: Severity;
  title_bn: string;
  reason_bn: string;
  /** the exact line in the original document that triggered the flag */
  quote?: string;
  fix_hint_bn: string;
}

export interface Risk {
  level: RiskLevel;
  summary_bn: string;
  counts: { HIGH: number; MEDIUM: number; LOW: number };
}

export interface ChecklistItem {
  title_bn: string;
  desc_bn: string;
  url?: string;
  url_label?: string;
}

export interface KnownFlag {
  identifier: string;
  kind: "wallet" | "license";
  count: number;
  last_seen?: string;
}

/** Full API response for one analyzed document. */
export interface AnalysisResult {
  id: string;
  doc_type: DocType;
  risk: Risk;
  flags: Flag[];
  ai_notes: string[];
  fields: ExtractedFields;
  /** phone-masked version of the raw text, safe to display */
  raw_text_display: string;
  checklist: ChecklistItem[];
  questions: string[];
  known_flags: KnownFlag[];
  created_at: string;
  cached?: boolean;
}

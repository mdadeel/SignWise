// Gemini reads the document; these rules decide what it means. Every flag
// carries the source line so the reader can check the claim themselves.
// Owner: Prattoy (logic); Shreya audits wording and fee facts.
// New rules need a corpus sample: see CONTRIBUTING.md.

import type { DocType, Flag, Risk, Severity } from "./types";
import type { ExtractedFields } from "./types";

export interface RuleContext {
  docType: DocType;
  fields: ExtractedFields;
  rawText: string;
}

export interface RuleHit {
  /** exact line from the original document that triggered this flag */
  quote?: string;
  /** override the rule's default severity if the hit is worse/lighter */
  severity?: Severity;
  /** optional dynamic Bangla reason suffix (e.g. the actual number) */
  reason_bn_extra?: string;
}

export interface Rule {
  id: string;
  applies_to: "both" | DocType;
  severity: Severity;
  title_bn: string;
  reason_bn: string;
  fix_hint_bn: string;
  check: (ctx: RuleContext) => RuleHit | null;
}

// We split on newline, danda and sentence-ending dot; dense Bangla prose may
// still arrive as one long line.
/** Returns the first matching line, or null, so a flag can quote the original. */
export function findLine(rawText: string, pred: (line: string) => boolean): string | null {
  for (const raw of rawText.split(/\n|।|(?<=\.)\s/)) {
    const line = raw.trim();
    if (line && pred(line)) return line;
  }
  return null;
}

const has = (text: string, re: RegExp) => re.test(text);

// Rough monthly pay by currency for the salary-lure check; verify with Shreya.
const TYPICAL_MONTHLY: Record<string, number> = {
  AED: 900, // UAE unskilled/semi-skilled
  SAR: 1100, // Saudi Arabia
  QAR: 1100, // Qatar
  KWD: 90,
  OMR: 160,
  MYR: 1500, // Malaysia
  SGD: 700,
  USD: 400,
  BDT: 15000 // domestic reference point
};
// 35k BDT is our warning line for total fees; Shreya checks it against the BMET schedule.
const FEE_TOTAL_WARN_BDT = 35_000;

export const RULES: Rule[] = [
  // Payment demanded into a personal wallet. HIGH: the money is gone before any contract.
  {
    id: "R01",
    applies_to: "both",
    severity: "HIGH",
    title_bn: "ব্যক্তিগত ওয়ালেটে টাকা",
    reason_bn: "অগ্রিম বা ফি টাকা ব্যক্তিগত বিকাশ/নগদ/রকেট নম্বরে পাঠাতে বলা হয়েছে। বৈধ এজেন্সি সাধারণত ব্যক্তিগত ওয়ালেটে টাকা নেয় না।",
    fix_hint_bn: "টাকা দেওয়ার আগে অফিসিয়াল ব্যাংক হিসাব চান এবং প্রতিটি পেমেন্টের রসিদ নিন।",
    check: ({ fields, rawText }) => {
      const fromFields =
        fields.fees.some((f) => f.payee_type === "personal_wallet") ||
        fields.payment_accounts.some((a) => a.type === "personal");
      const line = findLine(rawText, (l) => {
        const compact = l.replace(/[-\s]/g, "");
        return (
          /01[3-9]\d{8}/.test(compact) &&
          has(l, /(অগ্রিম|advance|ফি|fee|জমা|টাকা|ভাড়া|deposit)/i) &&
          has(l, /(বিকাশ|নগদ|রকেট|bkash|nagad|rocket|পার্সোনাল|personal)/i)
        );
      });
      if (fromFields) {
        const fee = fields.fees.find((f) => f.payee_type === "personal_wallet");
        return { quote: line ?? fee?.payee ?? fee?.item ?? undefined };
      }
      return line ? { quote: line } : null;
    }
  },
  // Money asked for before a written contract. HIGH: the classic advance-fee setup.
  {
    id: "R02",
    applies_to: "job_offer",
    severity: "HIGH",
    title_bn: "আগে টাকা, পরে চুক্তি",
    reason_bn: "লিখিত চুক্তি না দেখিয়েই আগে টাকা দিতে বলা হয়েছে। এটি প্রতারণার সবচেয়ে সাধারণ প্যাটার্ন।",
    fix_hint_bn: "লিখিত চুক্তি ও ভিসার কপি না পেয়ে এক টাকাও দেবেন না।",
    check: ({ fields }) => {
      const before = fields.fees.find((f) => f.timing === "before_contract");
      if (before && !fields.contract_reference) return { quote: before.item || undefined };
      return null;
    }
  },
  // No employer named, only a country or a promise. HIGH: nobody to verify or chase.
  {
    id: "R03",
    applies_to: "job_offer",
    severity: "HIGH",
    title_bn: "চাকরিদাতার নাম নেই",
    reason_bn: "কোন কোম্পানিতে কাজ নিতে হবে তার নাম লেখা নেই — শুধু দেশ বা ‘ভালো চাকরি’ বলা হয়েছে।",
    fix_hint_bn: "চাকরিদাতার পুরো নাম, ঠিকানা ও যোগাযোগ নম্বর লিখিতভাবে চান।",
    check: ({ fields }) => (fields.employer_name ? null : {})
  },
  // Passport handed over or held by the recruiter. HIGH: it removes the worker's leverage.
  {
    id: "R04",
    applies_to: "both",
    severity: "HIGH",
    title_bn: "পাসপোর্ট জমা রাখার শর্ত",
    reason_bn: "পাসপোর্ট জমা রাখা বা রেখে দেওয়ার কথা লেখা/বলা হয়েছে। প্রায় সব ক্ষেত্রে এটি অবৈধ।",
    fix_hint_bn: "পাসপোর্ট কারও হাতে জমা দেবেন না; জমা দিতে বললে অভিযোগ করুন (হেল্পলাইন ১৬২৫৪)।",
    check: ({ fields }) => {
      if (fields.passport_clause === "none") return null;
      return { quote: fields.quotes.passport_clause || undefined };
    }
  },
  // Work offered on a visit visa. HIGH: the worker would be in the country illegally.
  {
    id: "R05",
    applies_to: "job_offer",
    severity: "HIGH",
    title_bn: "ভিজিট ভিসায় কাজের প্রস্তাব",
    reason_bn: "ভিজিট ভিসায় গিয়ে কাজ করার কথা বলা হয়েছে। এতে আপনি সেখানে অবৈধ অবস্থায় পড়বেন।",
    fix_hint_bn: "শুধু সঠিক কাজের ভিসায় (work permit/employment visa) যান; ভিসার ধরন লিখিতভাবে চান।",
    check: ({ rawText }) => {
      const line = findLine(rawText, (l) => has(l, /(ভিজিট\s*ভিসা|visit\s*visa)/i) && has(l, /(কাজ|work|job|জব|কর্ম)/i));
      if (line) return { quote: line };
      if (has(rawText, /(ভিজিট\s*ভিসা|visit\s*visa)/i) && has(rawText, /(কাজ|work|job)/i)) return {};
      return null;
    }
  },
  // Salary far above local norms. MEDIUM: a lure, not proof on its own.
  {
    id: "R06",
    applies_to: "job_offer",
    severity: "MEDIUM",
    title_bn: "বেতন অস্বাভাবিক বেশি",
    reason_bn: "ওই দেশের সাধারণ বেতনের চেয়ে অনেক বেশি টাকার প্রতিশ্রুতি দেওয়া হয়েছে — প্রলোভন দেখানোর সাধারণ কৌশল।",
    fix_hint_bn: "একই পদের বাস্তব বেতন কয়েকটি উৎসে মিলিয়ে দেখুন; অতিরিক্ত লোভনীক অফারে সতর্ক হন।",
    check: ({ fields }) => {
      const typical = TYPICAL_MONTHLY[fields.salary_currency];
      if (!typical || fields.salary_monthly <= 0) return null;
      if (fields.salary_monthly >= 2 * typical) {
        return { quote: fields.quotes.salary || undefined };
      }
      return null;
    }
  },
  // Deadline pressure, like "today only". MEDIUM: it stops the reader checking.
  {
    id: "R07",
    applies_to: "both",
    severity: "MEDIUM",
    title_bn: "তাড়াহুড়ো করা হচ্ছে",
    reason_bn: "‘আজই টাকা দিন’, ‘সিট শেষ’, ‘কাল বাড়াও’ ধরনের চাপ দেওয়া হয়েছে — ভাবার সময় না দেওয়া একটি সতর্ক সংকেত।",
    fix_hint_bn: "যত চাপই আসুক, সিদ্ধান্তে অন্তত ২৪ ঘণ্টা সময় নিন এবং পরিবারকে জানান।",
    check: ({ rawText, fields }) => {
      const line = findLine(rawText, (l) =>
        has(l, /(আজই|আজকের\s*মধ্যে|কালকের\s*মধ্যে|কাল\s*রাত|সিট\s*(শেষ|ফুরায়|ক্যান্সেল)|শেষ\s*তারিখ|অবিলম্বে|urgent|last\s*date)/i)
      );
      if (line) return { quote: line };
      return fields.deadline_pressure ? {} : null;
    }
  },
  // Missing or malformed BMET licence number. MEDIUM: unlicensed recruiting is not legitimate.
  {
    id: "R08",
    applies_to: "job_offer",
    severity: "MEDIUM",
    title_bn: "এজেন্সির লাইসেন্স নম্বর নেই",
    reason_bn: "এজেন্সির BMET লাইসেন্স নম্বর (RL-) লেখা নেই। লাইসেন্স ছাড়া বৈধ রিক্রুটিং সম্ভব নয়।",
    fix_hint_bn: "RL নম্বর চান এবং BMET-এর RAIMS তালিকায় মিলিয়ে দেখুন (নিচের লিঙ্কে)।",
    check: ({ fields }) => {
      if (!fields.agency_license_no) return {};
      if (!/RL\s*[-–]?\s*\d{3,4}/i.test(fields.agency_license_no)) {
        return { quote: fields.agency_license_no };
      }
      return null;
    }
  },
  // No breakdown of who pays travel, visa and food. MEDIUM: hidden costs arrive later.
  {
    id: "R09",
    applies_to: "job_offer",
    severity: "MEDIUM",
    title_bn: "কে কী খরচ বহন করবে তা লেখা নেই",
    reason_bn: "টিকিট, ভিসা, মেডিকেল, থাকা-খাওয়ার খরচ কে দেবে — কোনোটাই স্পষ্ট নয়। এই অস্পষ্টতা থেকেই পরে অতিরিক্ত টাকা দাবি করা হয়।",
    fix_hint_bn: "লিখিতভাবে চান: টিকিট, ভিসা, মেডিকেল, খাবার ও বাসার খরচ কে বহন করবে।",
    check: ({ fields }) => (fields.who_pays.length === 0 ? {} : null)
  },
  // Penalty equal to a whole month's pay. MEDIUM: disproportionate leverage.
  {
    id: "R10",
    applies_to: "both",
    severity: "MEDIUM",
    title_bn: "ভারী জরিমানা/কাটা শর্ত",
    reason_bn: "একটি শর্ত ভাঙলে সম্পূর্ণ বেতন/ভাড়ার সমান বা তার চেয়ে বেশি জরিমানার বিধান আছে।",
    fix_hint_bn: "জরিমানার পরিমাণ সীমিত ও লিখিত করান; ‘সম্পূর্ণ বেতন কাটা’ ধরনের শর্ত মানবেন না।",
    check: ({ fields }) => {
      for (const p of fields.penalties) {
        if (p.amount > 0 && fields.salary_monthly > 0 && p.amount >= fields.salary_monthly) {
          return { quote: p.description || undefined };
        }
        if (!p.amount && has(p.description, /(সম্পূর্ণ|পুরো|full|entire)/i)) {
          return { quote: p.description || undefined };
        }
      }
      return null;
    }
  },
  // Notice missing for jobs, or over 90 days for rentals. MEDIUM: it locks the reader in.
  {
    id: "R11",
    applies_to: "both",
    severity: "MEDIUM",
    title_bn: "নোটিশ পিরিয়ড সমস্যাযুক্ত",
    fix_hint_bn: "নোটিশ পিরিয়ড লিখিত ও বাস্তবসম্মত করান (চাকরিতে সাধারণত ১ মাস, বাসায় ১–২ মাস)।",
    reason_bn: "নোটিশ পিরিয়ড অনুপস্থিত বা অস্বাভাবিক দীর্ঘ।",
    check: ({ docType, fields }) => {
      if (docType === "job_offer") {
        if (fields.notice_period_days === 0) return { quote: fields.quotes.notice_period || undefined };
        return null;
      }
      if (fields.notice_period_days > 90) {
        return {
          quote: fields.quotes.notice_period || undefined,
          reason_bn_extra: `নোটিশ দিতে হবে ${fields.notice_period_days} দিন আগে — এটি অস্বাভাবিক দীর্ঘ।`
        };
      }
      return null;
    }
  },
  // Auto-renewal clause. MEDIUM: the tenant can be committed without a new agreement.
  {
    id: "R12",
    applies_to: "rental",
    severity: "MEDIUM",
    title_bn: "স্বয়ংক্রিয় নবায়ন শর্ত",
    reason_bn: "চুক্তির মেয়াদ শেষে স্বয়ংক্রিয়ভাবে নবায়ন হওয়ার শর্ত আছে — আপনার অজান্তেই নতুন মেয়াদ শুরু হয়ে যেতে পারে।",
    fix_hint_bn: "নবায়ন শুধু লিখিত সম্মতির ভিত্তিতে হবে — এমন শর্ত করান।",
    check: ({ rawText }) => {
      const line = findLine(rawText, (l) => has(l, /(স্বয়ংক্রিয়.*নবায়ন|auto.?renew)/i));
      if (line) return { quote: line };
      return null;
    }
  },
  // Only WhatsApp or Facebook contact. MEDIUM: no office to visit, no address to trace.
  {
    id: "R13",
    applies_to: "both",
    severity: "MEDIUM",
    title_bn: "শুধু ফেসবুক/হোয়াটসঅ্যাপে যোগাযোগ",
    reason_bn: "যোগাযোগের একমাত্র মাধ্যম সোশ্যাল মিডিয়া বা মেসেজিং; কোনো অফিস ঠিকানা নেই।",
    fix_hint_bn: "অফিসের শারীরিক ঠিকানা চান এবং একবার সরাসরি গিয়ে দেখুন।",
    check: ({ fields, rawText }) => {
      const social = /(whatsapp|হোয়াটস|ফেসবুক|facebook|messenger|মেসেঞ্জার)/i;
      const line = findLine(rawText, (l) => social.test(l));
      if (line && !fields.employer_address) return { quote: line };
      if (has(rawText, social) && !fields.employer_address) return {};
      return null;
    }
  },
  // Total fees above the usual range. MEDIUM: the threshold is a research call, not law.
  {
    id: "R14",
    applies_to: "job_offer",
    severity: "MEDIUM",
    title_bn: "মোট ফি স্বাভাবিকের চেয়ে বেশি",
    reason_bn: "সব ফি/চার্জ মিলিয়ে অস্বাভাবিক বড় অঙ্কের টাকা চাওয়া হচ্ছে। সরকার রিক্রুটিং ফি নির্ধারণ করে — বেশি নেওয়া অবৈধ।",
    fix_hint_bn: "সরকারি নির্ধারিত ফি-র তালিকা BMET ওয়েবসাইটে দেখুন; রসিদ ছাড়া টাকা দেবেন না।",
    check: ({ fields, rawText }) => {
      const total = fields.fees.reduce((sum, f) => sum + (f.amount > 0 ? f.amount : 0), 0);
      // We treat fees as BDT when টাকা/৳ appears or payment runs through a local
      // channel; cross-currency offers need a different threshold.
      const bdtSuspected =
        /টাকা|৳|taka|bdt/i.test(rawText) ||
        fields.fees.some(
          (f) => /টাকা|৳|taka|bdt/i.test(f.item) || ["bKash", "Nagad", "Rocket", "cash", "bank"].includes(f.payment_channel)
        );
      if (total > FEE_TOTAL_WARN_BDT && bdtSuspected) {
        return { quote: fields.quotes.fees || undefined };
      }
      return null;
    }
  },
  // No contract or receipt mentioned at all. LOW: weak evidence, not proof of fraud.
  {
    id: "R15",
    applies_to: "both",
    severity: "LOW",
    title_bn: "চুক্তি/রসিদের কোনো উল্লেখ নেই",
    reason_bn: "পুরো লেখায় লিখিত চুক্তি বা রসিদের কথা নেই — অর্থাৎ কোনো প্রমাণ থাকবে না।",
    fix_hint_bn: "প্রতিটি বড় কথা লিখিত নিন; প্রতিটি পেমেন্টের রসিদ রাখুন।",
    check: ({ rawText }) =>
      has(rawText, /(রসিদ|receipt|চুক্তি|contract|agreement|চুক্তিপত্র)/i) ? null : {}
  }
];

/** Returns flags sorted by severity; one broken rule is skipped, not fatal. */
export function runRules(ctx: RuleContext): Flag[] {
  const flags: Flag[] = [];
  for (const rule of RULES) {
    if (rule.applies_to !== "both" && rule.applies_to !== ctx.docType) continue;
    let hit: RuleHit | null = null;
    try {
      hit = rule.check(ctx);
    } catch {
      // A bad rule should not sink the whole analysis.
      hit = null;
    }
    if (!hit) continue;
    flags.push({
      rule_id: rule.id,
      severity: hit.severity ?? rule.severity,
      title_bn: rule.title_bn,
      reason_bn: hit.reason_bn_extra ?? rule.reason_bn,
      quote: hit.quote || undefined,
      fix_hint_bn: rule.fix_hint_bn
    });
  }
  const order: Record<Severity, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  return flags.sort((a, b) => order[a.severity] - order[b.severity]);
}

const SUMMARY: Record<Risk["level"], string> = {
  high: "উচ্চ ঝুঁকি — নিচের সমস্যাগুলো মিটিয়ে না নিয়ে টাকা দেবেন না, সই করবেন না।",
  medium: "মাঝারি ঝুঁকি — সই বা পেমেন্টের আগে নিচের বিষয়গুলো স্পষ্ট করুন।",
  low: "ঝুঁকি কম দেখা যাচ্ছে — তবু লিখিত চুক্তি ও রসিদ ছাড়া কোনো টাকা দেবেন না।"
};

// HIGH is decisive on its own; two MEDIUMs are needed because one gap alone is common.
/** Returns the risk level, its Bangla summary and the severity counts. */
export function scoreFlags(flags: Flag[]): Risk {
  const counts = {
    HIGH: flags.filter((f) => f.severity === "HIGH").length,
    MEDIUM: flags.filter((f) => f.severity === "MEDIUM").length,
    LOW: flags.filter((f) => f.severity === "LOW").length
  };
  let level: Risk["level"] = "low";
  if (counts.HIGH > 0) level = "high";
  else if (counts.MEDIUM >= 2) level = "medium";
  return { level, summary_bn: SUMMARY[level], counts };
}

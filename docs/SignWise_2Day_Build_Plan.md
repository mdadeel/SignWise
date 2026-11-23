# SignWise — 2-Day Hackathon Build Plan
**AI Builders Hackathon 2026 · Track: CyberTech & Digital Trust · Team Pokemon (4 members)**

> Goal: a working, deployed, demo-able MVP — Bangla-first, mobile web app that takes a photo/PDF/pasted
> message of a job offer or rental agreement and returns: risk level, flagged clauses with source lines,
> fraud signals, "check before you pay" checklist with official links, ready-to-send questions, and an
> evidence pack. **Not** a lawyer, not a verdict — flags and questions. That is exactly the proposal's MVP
> definition, so we build that and nothing else.

---

## 0. The one rule of a 2-day hackathon

**You are graded on the demo, not the codebase.** Every hour must go into either (a) the demo flow,
(b) the AI pipeline, or (c) the rule engine. Everything else is static data or gets cut.

Two hard truths from the proposal that we will exploit:

1. **You don't need Tesseract.** Gemini Flash is multimodal — one API call does photo → text → structured
   JSON. This deletes an entire pipeline step (OCR setup, Bangla traineddata, image preprocessing) that
   would otherwise eat half a day. The proposal's own fallback ("a vision model API") is the better choice.
2. **You don't need a vector store.** "Grounding" = a curated static JSON of official links + checklist
   items (BMET/RAIMS, BOESL, Probashi Kallyan Bank, hotline 16254). You link out; you don't retrieve.
   The proposal already says: "Start with links and a checklist."

---

## 1. Scope: KEEP / FAKE / CUT

| Proposal item | Decision | How |
|---|---|---|
| Upload photo/PDF or paste text | ✅ KEEP | Paste + image upload (PDF optional; image is the demo) |
| OCR Bangla + English | ✅ KEEP | **One Gemini call** (multimodal), not Tesseract |
| Extract structured fields → JSON | ✅ KEEP | Same Gemini call, **structured output** (responseSchema) |
| Rule engine, 20–30 red flag rules | ✅ KEEP | Plain TypeScript functions — this is your differentiator |
| Risk level + reasons in Bangla | ✅ KEEP | Score = rules output; Bangla reasons from rule templates + LLM |
| Marked clauses with exact source line | ✅ KEEP | LLM must return `quote` per field; UI highlights it |
| Fraud signals | ✅ KEEP | Rules on JSON + regex on raw text |
| Check-before-you-pay + official links | ✅ KEEP | **Static JSON** (Shreya curates tonight). Verify: RAIMS `raims.oep.gov.bd/agencies`, bmet.gov.bd, BOESL, 16254 hotline |
| Questions to ask (copy-to-send) | ✅ KEEP | Static templates + LLM-personalized, one copy button |
| Evidence pack PDF | ✅ KEEP (lite) | Print-optimized page + `window.print()` → judges see a real PDF, zero library risk |
| Report linking (same wallet across reports) | 🟡 FAKE | SQLite/JSON table of flagged wallet numbers, **pre-seeded with 6–8 entries**, show "⚠ flagged 3 times before". Real write path if 30 min spare |
| Privacy masking (passport/phone) | 🟡 LITE | Regex-mask phone/passport in raw text before logging; toggle in UI |
| Org dashboard, bulk scans, payments, auth | ❌ CUT | Say "post-pilot roadmap" in the deck |
| Vector store / RAG grounding | ❌ CUT | Static links JSON instead |
| Voice input | ❌ CUT | Phase 3, mention in roadmap slide |
| Login / user accounts | ❌ CUT | Anonymous session; "privacy: nothing saved by default" |
| Tesseract OCR pipeline | ❌ CUT | Gemini vision instead |

---

## 2. Architecture (single service, one deploy)

```
Phone browser (Next.js + Tailwind, Bangla UI)
   │  POST /api/analyze  { docType: "job_offer" | "rental", text?, imageBase64? }
   ▼
Next.js API route (Vercel)
   ├─ 1. Gemini Flash-Lite call (multimodal, structured output)  →  { fields[], quotes[], rawText }
   ├─ 2. Rule engine (pure TS, ~22 rules) over fields + regex(rawText) → flags[]
   ├─ 3. Scorer → risk: HIGH / MEDIUM / LOW + reasons
   └─ 4. Response { risk, flags[], checklist[], questions[], flaggedBefore[] }
                │
                ▼
        Result page: risk banner → flagged clauses (highlighted) → fraud signals
        → checklist w/ links → questions (copy) → "Evidence pack" (print view)
```

- **One LLM call per document** (vision + OCR + extraction + short Bangla notes in a single structured
  response). This matters because the free tier is small: community-tracked limits in late 2026 range
  from ~20 req/day on Flash to ~500–1,500/day on Flash-Lite depending on model. So: Flash-Lite for the
  pipeline, **cache every analysis by text hash**, and budget $10 for a paid key as demo insurance.
- **No database server.** `flags.db` = JSON file / SQLite for the "flagged before" fake.
- **No auth.** Nothing saved by default (this *is* your privacy story — lean into it).

### Structured output schema (freeze this on Day 1 morning)

```json
{
  "doc_type": "job_offer | rental",
  "raw_text": "...",
  "employer_name": "string | null",
  "employer_address_or_office": "string | null",
  "agency_name": "string | null",
  "agency_license_no": "string | null (RL-xxxx)",
  "destination_country": "string | null",
  "job_title": "string | null",
  "salary": { "amount": "number | null", "currency": "string | null", "period": "string | null" },
  "fees": [ { "item": "string", "amount": "number | null", "payee": "string | null",
              "payee_type": "agency | employer | personal_wallet | unknown",
              "payment_channel": "bKash | Nagad | Rocket | bank | cash | other | null",
              "timing": "before_contract | after_visa | on_arrival | other | null" } ],
  "payment_accounts": [ { "number": "string", "channel": "string", "type": "personal | business | unknown" } ],
  "passport_clause": "none | surrender | kept_by_recruiter | other",
  "penalties": [ { "description": "string", "amount": "number | null", "condition": "string | null" } ],
  "notice_period_days": "number | null",
  "working_hours": "string | null",
  "who_pays": [ { "item": "ticket | visa | medical | food | housing", "payer": "string | null" } ],
  "deadline_pressure": "boolean",
  "contract_reference": "boolean  (is a written contract mentioned?)",
  "quotes": { "<field>": "exact source line in original text" },
  "bangla_notes": ["1-line plain-Bangla observations"]
}
```

### First 15 rules for Prattoy (implement in this order)

| # | Rule | Signal | Severity |
|---|---|---|---|
| 1 | Fee paid to **personal wallet** (bKash/Nagad/Rocket personal) | `payee_type=personal_wallet` or regex `01[3-9]\d{8}` near টাকা/fee | HIGH |
| 2 | **Pay first, contract later** (fee `timing=before_contract`, no `contract_reference`) | fields + regex "চুক্তি...পরে" | HIGH |
| 3 | **No named employer** in a job offer | `employer_name=null` or generic ("দুবাই কোম্পানি") | HIGH |
| 4 | **Passport held** by recruiter/agency | `passport_clause != none` | HIGH |
| 5 | **Visit visa used for work** | raw text regex ভিজিট ভিসা + কাজ | HIGH |
| 6 | **Salary too good** vs country table (e.g. Gulf unskilled > 2× typical) | salary vs lookup table | MEDIUM |
| 7 | **Urgency pressure**: আজই, সিট শেষ, urgent, "কাল বাড়াও" | regex list | MEDIUM |
| 8 | **Agency license not verifiable** / missing RL number | `agency_license_no=null` or not in sample list | MEDIUM |
| 9 | **Who-pays-what missing** (no ticket/housing info) | `who_pays` empty | MEDIUM |
| 10 | **Penalty clause uncapped or > 1 month salary** | penalties + salary | MEDIUM |
| 11 | **Notice period absent or absurd** (>90d tenant / 0d job) | `notice_period_days` | MEDIUM |
| 12 | **Auto-renewal clause** in rental | regex স্বয়ংক্রিয় নবায়ন / auto renew | MEDIUM |
| 13 | **Contact only via WhatsApp/FB**, no office address | regex + `employer_address_or_office=null` | MEDIUM |
| 14 | **Fee > statutory norm** (agency charging beyond govt-fixed fee) | fee amounts vs table | HIGH |
| 15 | **Evidence thin**: no contract, no receipt mentioned | combination | LOW |

**Scoring:** any HIGH → 🔴 High · 2+ MEDIUM → 🟠 Medium · else 🟢 Low.
Every flag = `{ rule_id, severity, bangla_reason, quote, fix_hint }`. The `quote` is what makes judges
trust it — "every flag shows the exact line it came from" is in your proposal, so it must work.

---

## 3. Tech stack (decide tonight, don't debate during)

| Layer | Choice | Why |
|---|---|---|
| App | **Next.js 14 (App Router) + Tailwind**, one repo | One deploy on Vercel; API routes = backend; mobile-first easy |
| LLM | **Gemini via Google AI Studio key** (Flash-Lite pipeline, Flash optional) | Free tier, multimodal (kills OCR), structured output support |
| Rules | **Pure TypeScript** in `/lib/rules/*.ts`, each rule a function, one test file | Auditable, fast to write, demo-friendly ("rules make the final call") |
| "DB" | JSON file + in-memory cache (text-hash → result) | Zero setup; caching survives demo jitters |
| Evidence pack | Print-optimized React page + `window.print()` | Real PDF for judges, no PDF library, 30 min |
| Deploy | **Vercel** (public URL for judges) + laptop hotspot as fallback | |
| Backup option | If Naimur is far faster in Python: Vite+React front + FastAPI back, same pipeline. Decide **tonight**, not Day 1. | Use whichever the AI/backend person ships faster |

**Tonight (3–4 hrs, before Day 1):**
- [ ] Create Google AI Studio API key; test one multimodal call with a photo of a Bangla letter
- [ ] `create-next-app`, Tailwind, push to GitHub, connect Vercel (green deploy = confidence)
- [ ] Freeze the JSON schema above (copy into repo `lib/schema.ts`)
- [ ] Shreya: collect official links + write checklist content (RAIMS agency search, BMET, BOESL, Probashi Kallyan Bank, 16254 hotline, DOEL... verify each URL actually opens)
- [ ] Prattoy: write **10 sample documents** (4 scam job offers with realistic bKash numbers, 3 clean offers, 3 rental agreements with nasty clauses) — Bangla, realistic, *these are the demo*
- [ ] Naimur: seed 6–8 entries in `flags.db` (wallet numbers "flagged before")

---

## 4. Hour-by-hour schedule (4 people, parallel tracks)

### DAY 1 — make the pipeline real

| Time | Shahnawas (FE/Bangla UX) | Naimur (AI/backend) | Prattoy (rules/testing) | Shreya (research/docs) |
|---|---|---|---|---|
| 09–10:30 | App shell: home page (upload/paste box, 2 doc-type tabs), route setup | **Spike**: one photo → Gemini → JSON end-to-end in a script | Turn schema into TS types; scaffold rule runner + 3 rules | Finish links JSON + checklist copy; start pitch deck outline |
| 10:30–13 | Results page layout (risk banner, flag cards, clause list) | Wire `/api/analyze` route + caching + error handling | Rules 4–9; build a tiny CLI that runs all rules on all 10 samples and prints a table | Draft demo script v1; collect 1-line Bangla translations for all rule reasons |
| 13–14 | Lunch + 15-min standup (blockers only) | | | |
| 14–18 | Flag cards with **source-line highlight**, fraud signals section | Structured-output hardening: retries, JSON validation, quote mapping | Rules 10–15; scorer (HIGH/MED/LOW); fix rules that misfire on Shreya's samples | Pitch deck (problem → demo flow → rules+AI → impact → roadmap) |
| 18–19 | **Integration #1: first end-to-end run in the browser** — everyone watches | | | |
| 19–22 | Checklist + questions-to-ask sections, copy buttons | Evidence pack print view | Run all 10 samples, tune thresholds, log bugs | Deck polish; write judge Q&A cheat-sheet |
| 22:00 | Internal demo to the team. List every rough edge. **Sleep.** | | | |

### DAY 2 — polish, then FREEZE

| Time | Who | What |
|---|---|---|
| 09–11 | Naimur | Privacy masking (regex phone/passport), "delete after analysis" default, quota watchdog |
| 09–11 | Prattoy | Rule edge cases + "flagged N times before" fake wired to UI |
| 09–11 | Shahnawas | Mobile polish: thumb-reach, Bangla font sizing, loading state ("বিশ্লেষণ চলছে…"), empty/error states |
| 09–11 | Shreya | Deck final + demo script v2 with exact clicks |
| 11–14 | All | **Feature freeze at 12:00.** Bug-fix only. Rehearse demo twice on the deployed URL, with demo Wi-Fi off (hotspot) |
| 14–16 | Naimur | Pre-run ALL demo docs → confirm cache returns instantly; record 90-sec backup video of the flow |
| 14–16 | Shahnawas + Shreya | Rehearse full pitch 3×, time it, cut anything over 4 min |
| 16–18 | All | Final deploy check on phone (both iOS & Android browser if possible), screenshots for slides |
| Evening | All | Sleep early. Tired demos lose. |

---

## 5. The 3.5-minute demo script

1. **(0:00–0:20) Problem.** "Every year lakhs of Bangladeshis go abroad. The dalal asks for advance bKash
   before any contract exists. Nobody stands next to them at the moment of payment and says — wait, check
   this first. SignWise does."
2. **(0:20–0:50) The flow.** Phone in hand: paste/photo a scam job offer → tap "বিশ্লেষণ করুন" → loading.
3. **(0:50–1:50) Result on the scam offer.** 🔴 High risk. Show 2–3 flags **with the exact source lines**
   (personal bKash number, pay-first clause, no employer name). Tap a flag → the original text highlight.
4. **(1:50–2:20) Contrast.** Scan a *legit-looking* offer with one bad clause → 🟠 Medium. This shows
   nuance, not a scam-detector toy.
5. **(2:20–2:50) After-the-warning features.** Checklist with **real RAIMS license check link**, ready-to-send
   Bangla questions (tap → copy), then Evidence Pack → print → a real PDF with timeline + flags.
6. **(2:50–3:20) Why trust it.** "The LLM only reads and explains. **The final red flags come from 22
   auditable rules in code** — every flag cites its line. Numbers are masked before any model call, files
   deleted after analysis. This is the wallet number — it was flagged 3 times before by other users."
7. **(3:20–3:40) Roadmap.** Pilot with migrant help desks, voice input for non-readers, report linking.

**Demo resilience (non-negotiable):**
- Pre-run every demo document before presenting; the cache answers instantly.
- Backup: screen-recorded video on the laptop + screenshots in the deck.
- Second phone with hotspot, already connected.

---

## 6. Judge Q&A cheat-sheet

- **"Isn't this just ChatGPT?"** → No: deterministic rules make the call, every flag cites its source line,
  output is Bangla-first for non-English readers, and we route to *official* verification (BMET RAIMS),
  not AI opinion. You can audit every rule in our repo.
- **"What if the LLM misreads a photo?"** → We show extracted text and let the user correct it before
  analysis (that's the proposal's own risk mitigation — implement it as a 20-line "confirm text" step).
- **"How do you verify agencies for real?"** → We link to BMET's RAIMS portal for the license check today;
  automatic matching is Phase 2 when data access allows (say this honestly).
- **"Privacy?"** → Masking, nothing stored by default, deletion after analysis.
- **"Cost per scan?"** → One Flash-Lite call per doc; free tier covers pilots, caching for common templates.
- **"Legal liability?"** → Fixed: "not legal advice" — flags + questions + official sources, never verdicts.

---

## 7. If you fall behind (triage order)

Cut in this order, from the bottom of the demo up:
1. Rental agreement second doc-type → keep one perfect doc-type (job offers are the stronger story)
2. Evidence pack print view (screenshot a mock in slides)
3. "Flagged N times before" social proof
4. Masking toggle (keep the claim in deck, it's true if you delete-after-analysis)
5. **Never cut:** risk banner, source-line highlight, one checklist with the RAIMS link, the rules-make-the-call pitch.

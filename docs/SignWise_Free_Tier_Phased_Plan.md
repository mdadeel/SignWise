# SignWise — Full Free-Tier Build Plan (Phased)
**AI Builders Hackathon 2026 → beyond · Team Pokemon · Total cost: 0৳ until Phase 4**

> Strategy: **win the hackathon with a demo (Phase 1), then grow the same codebase into a pilot-ready
> product (Phases 2–4) without spending a taka.** Every service below has a real free tier — with its
> limits listed, so nothing surprises you at 2 a.m.

---

## 1. Team role matrix (fixed for all phases)

| Member | Strength | Owns | Does NOT touch |
|---|---|---|---|
| **Adeel** (you, leader) | Backend + frontend + AI | Architecture, AI pipeline (Gemini prompts, JSON schema), `/api/analyze`, deployment, code review, final calls | — |
| **Naimur** | MERN | Frontend (all React/Tailwind UI), Node endpoints, component polish, mobile UX | Prompt design, rules logic |
| **Prottoy** | Database | MongoDB Atlas schema, caching collection, flags/report-linking aggregation, privacy (auto-delete, masking), backups | Frontend |
| **Shreya** | Research + auditing | Official links verification, **golden test corpus** (sample docs), rule audit (checks every flag against real legal facts), Bangla clarity testing, docs, pitch, partnerships | Code |

**Rule of thumb:** Adeel + Naimur ship code, Prottoy ships data, Shreya ships *trust*. In a product whose
whole pitch is "rules make the final call, not AI opinion," the auditor role is as important as the coders.

---

## 2. The free-tier stack (master table)

| Layer | Service | Free tier (approx.) | Fallback if exceeded |
|---|---|---|---|
| Code + CI | GitHub Free | Unlimited private repos | — |
| Hosting (app + API) | **Vercel Hobby** | ~100 GB bandwidth/mo, serverless functions, `*.vercel.app` domain | Netlify / Cloudflare Pages free |
| LLM pipeline | **Gemini API (AI Studio) — Flash-Lite** | Community-tracked late-2026: ~500–1,500 req/day on Flash-Lite; only ~20/day on big Flash models → **use Flash-Lite** | **Groq free tier** (Llama, very fast) via one env-var swap |
| Vision/OCR | Gemini multimodal (same call) | Included above | — |
| Database | **MongoDB Atlas M0** | 512 MB storage, shared cluster — enough for ~100k+ analyses of JSON | Supabase Free (500 MB Postgres + auth + storage) |
| Auth (Phase 2+) | Firebase Auth or Supabase Auth | Free core (email/Google login) | Stay anonymous-only |
| File storage | **None by default** (privacy feature) | Deleting after analysis is the pitch; if needed: Supabase Storage 1 GB | — |
| PDF evidence pack | Browser `window.print()` → Save as PDF | Free, zero server | jsPDF / react-pdf (open source) |
| Bangla fonts | Google Fonts (Hind Siliguri / Noto Sans Bengali) | Free CDN | Self-host woff2 in repo |
| Analytics | PostHog free (~1M events/mo) or Vercel Analytics | Free | Plausible self-host later |
| Error tracking | Sentry free (~5k errors/mo) | Free | console + Vercel logs |
| Uptime | UptimeRobot free (50 monitors, 5-min checks) | Free | — |
| Bot channel (Phase 3) | **Telegram Bot API** | Completely free, unlimited-ish for small scale | WhatsApp Cloud API free tier (1k conversations/mo, needs Meta setup) |
| Email (Phase 3+) | Resend free (~100/day) or Firebase email | Free | No email — Telegram only |
| Demo video | YouTube unlisted | Free | — |
| Domain | `signwise.vercel.app` | Free forever | Phase 4 optional: ~1,200৳/yr custom domain (only cost in the whole plan) |

**Two golden free-tier rules:**
1. **Cache every analysis by text hash** (Prottoy's first job). Same document scanned twice = 0 API calls.
   This one decision makes the free LLM tier survive a pilot.
2. **One LLM call per document.** Photo → text → JSON in a single multimodal structured-output request.
   No separate OCR step, no second "explain" call. Cheap *and* simple.

---

## 3. Phase 0 — Tonight (3–4 hrs, before the clock starts)

**Goal: nothing blocks Day 1.**

| Who | Tasks |
|---|---|
| Adeel | Google AI Studio key → test 1 multimodal call (photo of a Bangla job-offer letter → JSON). `create-next-app` + Tailwind + GitHub repo + Vercel connected (green deploy tonight). Write `lib/schema.ts` (the extraction JSON schema) |
| Naimur | Repo setup: folder structure, Tailwind theme (Bangla font, colors: red/orange/green risk palette), empty pages for Home/Result/About |
| Prottoy | MongoDB Atlas M0 cluster created, `.env` wired, one `analyses` collection with a text-hash unique index |
| Shreya | Collect + **open and verify** official links: BMET RAIMS agency search (raims.oep.gov.bd/agencies), bmet.gov.bd, BOESL, Probashi Kallyan Bank, hotline 16254, DOEL. Write checklist content in Bangla. Start 10 sample documents (4 scam offers, 3 clean offers, 3 rentals) |

**Exit criteria:** repo deploys to Vercel, one Gemini call returns valid JSON, Atlas accepts a write, links JSON exists.

---

## 4. Phase 1 — Hackathon 48h: the Demo MVP

*(Full hour-by-hour schedule is in `SignWise_2Day_Build_Plan.md`. Compressed here for continuity.)*

**Scope:** paste/photo → 1 Gemini call → 15 rules → risk level + flags with source lines → checklist →
questions → print-to-PDF evidence pack. Fake-but-honest "flagged N times before" (pre-seeded table).

| Who | Ships |
|---|---|
| Adeel | `/api/analyze` (Gemini structured output + validation + cache check), scorer integration |
| Naimur | Home (upload/paste, 2 doc-type tabs), Result page (risk banner, flag cards, highlight source lines, checklist, copy-to-ask questions), loading/error states |
| Prottoy | Cache reads/writes, seeded `known_flags` collection (6–8 wallet numbers), masking helper |
| Shreya | Finalize 10-sample corpus, run every sample through the app, **audit every flag's Bangla reason**, pitch deck + demo script + judge Q&A sheet |

**Exit criteria (demo-ready):** all 10 samples produce correct risk levels; scam samples show flags *with
quotes*; clean ones don't false-alarm; full flow works on a phone; 90-sec backup video recorded.

---

## 5. Phase 2 — Weeks 1–2 after the hackathon: Stabilize & Harden

**Goal: turn the demo into something you'd let a stranger use.** Cadence: 3 evenings + 1 weekend day
(you're students — don't pretend you'll code daily).

### 5.1 Backend & data
- **Real data flow for flags (Prottoy):** every analysis writes `{doc_hash, flags[], created_at}`; the
  "flagged N times before" becomes **real** (aggregate query on wallet/agency fields). This is the moment
  your fake becomes your moat — scam patterns accumulate.
- **Auto-delete job (Prottoy):** uploaded images purged after analysis (24h max retention), matching the
  privacy promise in your proposal. A cron on Vercel (`vercel.json` scheduled function, free).
- **Quota watchdog (Adeel):** counter of Gemini calls/day; when >80% of free quota, auto-switch env var to
  Groq fallback. Also: `confirm-text` step — show extracted text, let user fix OCR mistakes before analysis
  (your proposal's own risk mitigation).

### 5.2 Frontend
- **Naimur:** PDF upload (not just images) via `pdf-parse`/`unpdf` (open source), responsive fixes from
  real phone testing, About page with "not legal advice" + privacy explainer, Bangla/English toggle.
- **Adeel:** rules count 15 → **25** (Shreya researches which: employment agency overcharging, visa type
  mismatch, salary-in-kind clauses, rental deposit refund terms).

### 5.3 Shreya's audit loop (the differentiator)
- Maintain the **golden corpus** as versioned test files: each sample has an expected-risks JSON.
  A simple `npm test` runs rules over all samples and flags mismatches. Prottoy wires the runner.
- Monthly scam-pattern research (Facebook jobs groups, news reports) → proposes new rules → Adeel
  implements → Shreya verifies with fresh samples.
- User clarity testing: give the app to 5 non-technical people (family, college juniors). If they can't
  explain a flag back to you, the Bangla copy is rewritten.

**Exit criteria:** 25 rules pass the corpus test; real "flagged before" counter; auto-delete works;
5 laypeople successfully used it unaided.

---

## 6. Phase 3 — Weeks 3–6: Pilot-ready (this is where your proposal's Phase 2 begins)

**Goal: an NGO/help-desk could actually pilot this.**

| Feature | Free-tier way | Owner |
|---|---|---|
| **Telegram bot** ("forward the scam message → get risk check") | Telegram Bot API, 100% free. Bot calls the same `/api/analyze`. Huge reach: migrant groups already live on Telegram | Naimur (bot) + Adeel (reuse API) |
| **Org dashboard lite** | Same app, `/dashboard` route behind free Firebase Auth: scans count, top flags, risk distribution — reads from Prottoy's aggregation | Prottoy (aggregation pipeline) + Naimur (UI) + Adeel (auth) |
| **Evidence pack v2** | Timeline view (chat/screenshots uploaded by user → ordered list) + print PDF. Still no PDF library | Naimur |
| **Feedback button** | One-tap "was this helpful / was the Bangla clear?" → `feedback` collection, reviewed weekly by Shreya | Prottoy + Shreya |
| **Pilot kit** (Shreya) | 1-page MoU draft for a help desk/NGO, onboarding guide, printed QR card (QR generator free) | Shreya |
| **Monitoring** | UptimeRobot on the Vercel URL + Sentry free tier | Adeel |

**Pilot target (matches your proposal):** 1–2 local help desks or your university career office; measure
documents scanned, users who asked for a written contract after a flag, evidence packs created, Bangla
clarity feedback — exactly the metrics in your proposal §3.

**Exit criteria:** bot live, dashboard shows real aggregated data, first external user (not team/family)
completes a scan end-to-end.

---

## 7. Phase 4 — Months 2–3: Scale & sustainability (your proposal's Phase 3)

- **Report linking graph** (same wallet/agency/phone across anonymous reports) — Prottoy: aggregation +
  simple similarity matching on normalized wallet numbers; still MongoDB, no Neo4j needed at this scale.
- **Voice input** (proposal Phase 3): Gemini can transcribe audio — record button → same pipeline.
  Helps users who can't read well. Free tier cost: one more multimodal call.
- **Custom domain** (~1,200৳/yr — the plan's first real expense) + institutional email later.
- **Grant applications** (Shreya leads): migration-focused NGOs, development programs, university funds —
  your proposal §5 already names this as the sustainability path. Zero-cost pilots *are* your evidence.
- **Paid org plan** only when an org asks: bulk scans + dashboard. bKash/Nagad has sandbox APIs —
  don't build payment until a real org is ready to pay.
- **Cost control at scale** (already built in Phase 2): caching, Flash-Lite first pass, heavy model only
  on low-confidence docs. If free tiers saturate: Gemini paid tier pennies-per-scan, or Groq's paid tier.
  By then, grant money covers it.

---

## 8. What stays free forever vs. what eventually costs

| Free forever (realistic) | First cost appears |
|---|---|
| Vercel Hobby, GitHub, Telegram bot, print-PDF, Google Fonts, UptimeRobot, Sentry free, Atlas M0 (until ~512MB) | Custom domain (~1,200৳/yr) → Phase 4 |
| Gemini Flash-Lite free tier (with caching + Groq fallback) covers hundreds of scans/month | LLM beyond free quotas once pilot volume grows → pennies/scan, grant-funded |
| MongoDB Atlas M0 for months of pilot data | Atlas M2 (~$9/mo) only if data > 512 MB |

---

## 9. Phase summary (one glance)

```
Phase 0  Tonight          Setup: deploy green, API key works, Atlas live, links verified
Phase 1  Hackathon 48h    Demo MVP: 15 rules, flags + quotes, checklist, evidence PDF  ← WIN THE HACKATHON
Phase 2  Weeks 1–2        Harden: 25 rules + golden-corpus tests, real flags counter,
                          auto-delete, quota watchdog, PDF upload, confirm-text step
Phase 3  Weeks 3–6        Pilot: Telegram bot, org dashboard lite, evidence v2,
                          pilot kit, 1–2 real help-desk partners
Phase 4  Months 2–3       Grow: report linking, voice input, domain, grants, paid org plan
```

**The one sentence to remember:** *the hackathon demo is 10% of the code and 80% of the risk —
but the rule engine + cache + corpus you build in Phase 1 is the seed of everything after, so build it
clean even under hackathon pressure.*

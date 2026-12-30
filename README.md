# SignWise 🛡️

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Next.js 14](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Node >=22](https://img.shields.io/badge/Node-%3E%3D22-339933?logo=node.js&logoColor=white)

**টাকা দেওয়ার আগে। সই করার আগে। আপনার অধিকার জানুন।**

A mobile-first, Bangla-first web app that checks an overseas job offer or a rental
agreement *before* money changes hands: risk level, flagged clauses **with the exact
source line**, fraud signals, official-verification checklist, ready-to-send questions,
and a printable evidence pack.

> The LLM reads and explains. **The rules in `lib/rules.ts` make the final red-flag call** —
> every flag cites the line it came from. Not legal advice; always points to official sources.

Full strategy docs live in `docs/` (2-day build plan + free-tier phased plan).

## Screenshots

<!-- Screenshots not captured yet. To add them, run `npm run dev`, capture the home page
(both document-type tabs) and a result page (red risk banner plus one quoted flag card),
save them as docs/screenshots/home.png and docs/screenshots/result.png, and link them here.
`npm test` checks that every local image linked from this README exists. -->
_Screenshots coming soon. Run `npm run dev` to see the app locally._

---

## Quickstart (5 minutes)

```bash
npm install
cp .env.example .env.local      # add GEMINI_API_KEY (free: aistudio.google.com/apikey)
npm run dev                     # http://localhost:3000
```

> **Security:** `.env.local` is required to run the app and must never be committed; copy the keys from `.env.example`.

MongoDB is **optional** — with no `MONGODB_URI` the app runs on an in-memory cache
(fine for the hackathon demo; Atlas M0 free cluster is the Phase 2 upgrade).

Run the offline rule-engine test suite (no API key needed):

```bash
npm run corpus
```

---

## How the pipeline works (one file per step)

```
app/page.tsx                 Home: doc-type tabs, paste/photo, "বিশ্লেষণ করুন"
  └─> app/api/analyze/route.ts     the whole pipeline (owner: Adeel)
        ├─ lib/mask.ts           mask NID + passport BEFORE the model call
        ├─ lib/db.ts             cache by doc-hash (0 API cost on re-scan) + known_flags
        ├─ lib/gemini.ts         ONE multimodal call: photo → text → structured JSON
        ├─ lib/normalize.ts      guarantee the JSON shape (never trust the model)
        ├─ lib/rules.ts          ★ 15 red-flag rules + risk scorer (owner: Prattoy)
        ├─ lib/content.ts        official links, checklist, questions (owner: Shreya)
        └─> app/components/ResultView.tsx   risk banner, flag cards w/ quotes,
                                             checklist, copy-to-send questions
app/evidence/page.tsx        printable Evidence Pack (window.print → PDF)
corpus/samples/*.json        golden test corpus (owner: Shreya)
corpus/ocr/                  Bangla OCR regression assets (Unlimited-OCR check)
scripts/check-corpus.ts      offline rule tests → `npm run corpus`
scripts/test-unlimited-ocr.py  Baidu Unlimited-OCR Bangla CER tester (see docs/ report)
scripts/seed-known-flags.mjs demo seed for "flagged N times before" → `npm run seed`
```

## Team ownership

| Member | Owns |
|---|---|
| **Adeel** (leader) | `app/api/analyze`, `lib/gemini.ts`, `lib/normalize.ts`, `lib/mask.ts`, deploy |
| **Naimur** | `app/page.tsx`, `app/components/ResultView.tsx`, `app/evidence/page.tsx`, mobile polish |
| **Prottoy** | `lib/db.ts`, Atlas schema + indexes, cache/quota strategy, seed script |
| **Shreya** | `corpus/`, `lib/content.ts` (verify every URL!), Bangla copy audit, pitch |

## Free-tier stack

| Service | Role | Free limit |
|---|---|---|
| Gemini API (Flash-Lite) | extraction | biggest free daily quota; cache makes re-scans free |
| Vercel Hobby | hosting | free `*.vercel.app` |
| MongoDB Atlas M0 | cache + known_flags | 512 MB, optional |
| Google Fonts (Hind Siliguri) | Bangla typography | free |
| Browser print | Evidence PDF | free |

## Adding a rule (Phase 2 target: 25)

1. Add a `Rule` to `RULES` in `lib/rules.ts` (id `R16`, …). `check()` returns `{ quote?, severity? }` or `null`.
2. Add a corpus sample with `expected.must_flag` (+ a negative sample).
3. `npm run corpus` must pass before you commit.

## Privacy

- **Pasted text:** NID/passport numbers are masked **before** the model call.
- **Photos** are sent to Google Gemini as they are, because masking inside an image is not possible here.
  NID/passport numbers in Gemini's transcription and quotes are masked before the result is cached or returned.
- Phone/wallet numbers stay for fraud detection. They are partly masked in the displayed document text and in
  the "flagged before" list; flag quotes show the source line with NID/passport numbers masked.
- Photos themselves are not stored. The masked analysis result (including the displayed text) is cached by
  content hash, in memory and, when `MONGODB_URI` is set, in MongoDB Atlas.
- For HIGH-risk documents, wallet and agency-licence numbers are counted in `known_flags`. They are stored as
  they are, with no link to who submitted the document.

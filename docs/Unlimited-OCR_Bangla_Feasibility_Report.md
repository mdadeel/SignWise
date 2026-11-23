# Unlimited-OCR (Baidu) — Bangla Feasibility Check for SignWise

**Date:** 2026-11-23 · **Tested by:** Adeel (with AI agent) · **Verdict: ✅ USE — but not this weekend**

> **TL;DR:** The repo is real (Baidu, MIT license, weights on Hugging Face) and its Bangla OCR is
> **excellent** — 0.63–1.27% character error rate on a contract-format Bangla document, with every
> fraud-critical field (bKash number, amounts, dates) transcribed exactly. BUT it needs a ~8 GB-VRAM
> GPU to run, which none of our machines (or the free tiers we use) have. So: **keep Gemini as the
> hackathon pipeline**, and adopt Unlimited-OCR as the **free, self-hosted OCR engine in Phase 2/3**
> via a Hugging Face ZeroGPU Space.

---

## 1. What was checked

| Question | Finding |
|---|---|
| Repo legit? | ✅ `github.com/baidu/Unlimited-OCR` — official Baidu Inc. account, 34 commits, first release Jun 2026; **Unlimited-OCR-2** (newer, Nov 2026) also on HF |
| License? | **MIT** — free for commercial use ✅ |
| Model size | 6.67 GB safetensors (3B total / 500M active params, bf16), 32K context |
| Bangla support? | ✅ 861 Bengali tokens in the tokenizer (749 real multi-char merges); live test confirms real transcription quality |
| Can WE run it? | ❌ Not on our machines: needs ~8 GB VRAM GPU (A10G/T4-class). Sandbox here: 2 CPU / 2 GB RAM / no GPU. Free Vercel/Atlas hosting: no GPU |
| Can it run FREE somewhere? | ✅ Yes — see deployment options (§5). Baidu's own demo Space runs on a free ZeroGPU A10G |

## 2. Live test results (the important part)

We rendered a controlled Bangla rental-contract image (our own corpus text `rental-flagged-01`,
Noto Sans Bengali, correct shaping), plus a **degraded "real-world" version** (rotated 2°, scaled to
640 px, JPEG quality 35, darkened) and sent both through **baidu/Unlimited-OCR-2** (their free Space).

| Test | CER (content only) | Real errors | Fraud-critical fields |
|---|---|---|---|
| Clean render | **0.63%** | 2 chars: `আকবর→আববর`, `পানির→পানির্ন` | **6/6 exact** |
| Degraded photo | **1.27%** | 1 char: `পার্সোনাল→পার্সিনাল` | **6/6 exact** |

Critical fields that were transcribed **exactly** in both runs: the 11-digit bKash number
`01712-345678` (R01 depends on it!), `১৫,০০০` rent, `৪৫,০০০` advance, `১২০` notice days,
`স্বয়ংক্রিয়` auto-renewal, `জরিমানা` penalty. Latency: **14–20 s/page** (on their A10G, includes
Space overhead). Output: 335 tokens for a 9-line page.

**Bonus feature:** the model emits **layout blocks with bounding boxes**
(`<BLOCK>text[x1,y1,x2,y2]<FORK>…`) — meaning we can map a flagged clause to its *position in the
image* and visually highlight it on the photo. That upgrades our "exact source line" promise to
"exact source line **shown on the document**".

Evidence files (committed): `corpus/ocr/` — test images, ground truth, raw OCR outputs, scores.
Reproduce anytime: `python scripts/test-unlimited-ocr.py`.

## 3. Decision for the hackathon weekend: **do NOT switch the pipeline**

Reasons:
1. Gemini Flash-Lite already does photo→text→JSON in **one call**. Adding Unlimited-OCR would add a
   second hop (OCR service → Gemini extraction) = more latency, more failure modes, zero demo benefit.
2. We have no GPU; hosting it free (Space/Colab) means depending on third-party uptime during judging.
3. The winning constraint is the *demo flow*, and it already works.

## 4. When it becomes valuable (Phase 2/3 — recommended upgrade path)

| Trigger | Why Unlimited-OCR wins then |
|---|---|
| Gemini free-tier quota becomes the bottleneck at pilot volume | Unlimited-OCR self-hosted = **unlimited free OCR**, MIT, no per-scan cost |
| "Highlight on document" feature (show the flagged clause on the photo) | Its bounding boxes give clause → image-region mapping for free |
| NGO partners ask "does data leave Bangladesh/Google?" | Self-hosted weights = documents never leave our own GPU/Space |
| Scanned multi-page agreements (rent contracts are often 2–4 pages) | Its specialty: 40+ page one-shot parsing, cross-page tables — Gemini charges per token for this |

Integration plan (when triggered): add `OCR_PROVIDER=gemini|unlimited` env flag; when
`unlimited`, the OCR step runs against our own Space endpoint and passes text (not the image) to
Gemini for extraction only. One ~50-line module — the rule engine is untouched.

## 5. Free deployment options (ranked)

| Option | GPU | Cost | Catch |
|---|---|---|---|
| **HF Spaces ZeroGPU** (like Baidu's own demo) | A100/A10G share | Free daily quota | Quota per visitor/day; needs `spaces` decorator; best default |
| **Google Colab free (T4 16 GB)** | T4 | Free ~4 h sessions | bf16→fp16 cast needed (T4 lacks bf16); session dies → cold restart |
| **Kaggle notebooks (2×T4, 30 h/week)** | T4 | Free | Same fp16 caveat; weekly quota |
| Call Baidu's public demo Space | A10G (theirs) | Free | **No SLA, rate limits, demo ToS — fine for testing, never for production** |
| Buy GPU later (grants) | — | $$ | Only when pilot volume justifies |

## 6. Risks / open items

- Our test used **rendered** text — realistic but synthetic. Before Phase 2: run 20 **real phone
  photos** (crumpled paper, sunlight, glare) through `scripts/test-unlimited-ocr.py` and re-score.
- The free Space is a demo — expect rate limits; never build production on it.
- Output markup (`<BLOCK>…<FORK>`) needs the 10-line parser (already written in the test script).
- Unlimited-OCR-2 (Nov 2026) supersedes v1 — use v2 weights for any deployment.
- Chinese vendor model in a Bangladesh-government-adjacent product → mention data-flow honestly in
  the privacy page (self-hosting resolves it).

---

**Bottom line for the team:** Unlimited-OCR is now a *validated* option for Bangla — keep it in the
Phase 2/3 pocket as our free, self-hosted OCR engine, and let the hackathon pipeline stay exactly
as built. Re-verify with real phone photos before committing the integration.

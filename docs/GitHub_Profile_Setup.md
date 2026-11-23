# Leader GitHub Profile — Setup Guide (Adeel)
*Goal: a judge opens your link for ~10 seconds during preliminary screening and immediately thinks
"this person actually builds things." That's the whole job.*

---

## 1. The URL you submit in the form

Format is simply:

```
https://github.com/<your-username>
```

Rules for the username itself:
- ✅ Professional and short: `adeel-chowdhury`, `shahnawas-adeel`, `adeeldev` — fine
- ❌ Avoid edgy/childish handles (`xXdarkcoderXx`, `pokemon-master-2004`) — if yours is like that and
  has history you care about, keep it but set **Display name** to your real name (that's what shows)
- The link must open to a **public** profile — test it in an incognito window before submitting
- If the profile is empty/new, that's worse than no polish: spend the 30 minutes below

## 2. What a judge sees in 10 seconds (fix these 6)

| # | Element | What "good" looks like |
|---|---|---|
| 1 | **Avatar** | Clear photo of your face (not anime, not a logo, not blank) |
| 2 | **Display name** | Real name: "Shahnawas Adeel" |
| 3 | **Bio** (one line) | `Full-stack & AI · Next.js, Node, Gemini API · Team Pokemon — AI Builders Hackathon 2026` |
| 4 | **Location + links** | Chattogram, Bangladesh · email/portfolio if you have one |
| 5 | **Pinned repos (4–6)** | SignWise FIRST, then your best 2–3 (course projects count — give them real READMEs) |
| 6 | **SignWise repo README** | One screenshot + "what it does" in 3 lines + stack badges (see §4) |

## 3. Optional 15-minute upgrade: profile README

GitHub shows a big intro block on your profile if you create a repo named **exactly your username**
(e.g. `github.com/adeel/adeel`). Add a `README.md` inside it:

```markdown
# সালাম, আমি Shahnawas Adeel 👋

**Team Leader, Team Pokemon** — AI Builders Hackathon 2026 (MU CSE Fest, Track: CyberTech & Digital Trust)

- 🔭 Building **SignWise** — Bangla-first contract & job-offer risk checker
  (rules + AI: the LLM reads, auditable code decides) → [github.com/<you>/signwise](https://github.com/<you>/signwise)
- 🌱 Working with: Next.js · TypeScript · Node/Express · MongoDB · Gemini API · Python
- 🎯 Goal: AI products that work for people who don't read English — migrant workers, tenants, freelancers
- 📫 Reach me: <your email> · <phone optional>

### Featured
| Project | What it is | Stack |
|---|---|---|
| [SignWise](https://github.com/<you>/signwise) | Contract/fraud risk checker in Bangla — 15-rule engine + Gemini multimodal pipeline | Next.js, TS, MongoDB, Gemini |
| <project 2> | <one line> | <stack> |
| <project 3> | <one line> | <stack> |
```

Replace the `<...>` placeholders. 10 minutes, huge perceived-quality boost.

## 4. SignWise repo polish (the repo judges will actually open)

- [ ] **Screenshots in README** — take 2: the home page (input form) and a result page with the red
      risk banner + a flag card with the quoted source line. Add near the top:
      `![SignWise result screen](docs/screenshots/result.png)`
- [ ] Repo **description** (the line under the repo name): `Bangla-first job-offer & rental contract
      risk checker — rules engine + Gemini · AI Builders Hackathon 2026`
- [ ] **Topics** (gear icon on repo page): `bangla`, `gemini`, `nextjs`, `fraud-detection`,
      `legaltech`, `ocr`, `typescript`
- [ ] Add **LICENSE** (MIT) — a repo with no license looks unfinished
- [ ] `.env` safety check: no API keys committed; `.env.example` present (already in repo ✅)
- [ ] If you deployed to Vercel: put the live link at the very top of the README — **a working demo
      link is the single strongest signal you can give**
- [ ] Have Naimur & Prottoy make a couple of visible commits (README fixes count) — shows real teamwork

## 5. Do this in the next 30 minutes

1. Photo avatar + real name + bio + location → 5 min
2. SignWise screenshots into README + description + topics + LICENSE → 10 min
3. Profile README (§3 template) → 10 min
4. Pin 4 repos → 1 min
5. Open `https://github.com/<you>` in an **incognito window** — confirm: avatar, bio, pinned repos,
   SignWise README all render, nothing says "404", no embarrassing repos public
6. Paste `https://github.com/<you>` into the registration form

## 6. Don't stress about

- **Green contribution graph** — nice, not decisive. Rulebook says profiles are "supporting evidence,"
  not the main criterion
- Follower counts, stars — judges don't care
- Perfect commit messages — "meaningful commits" is the bar
- Old messy repos — just unpin/hide them; don't mass-delete history you can't recreate

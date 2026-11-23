# SignWise Team — Hackathon Preparation Checklist
**MU CSE Fest 2026 · AI Builders Hackathon (powered by Phitron) · Track 07: CyberTech & Digital Trust**
*Compiled 22 Nov 2026 from the official site + official rulebook (both verified today). Links at the bottom.*

---

## 0. ⏰ READ THIS FIRST — deadline status

| Date | Event | Status |
|---|---|---|
| **20 Nov 2026** (rulebook) / **22 Nov 2026** (website banner) | Online Registration + Idea Submission deadline | **TODAY or already passed** — the site currently shows *"Pre-registration is closed"* |
| 25 Nov | **Top 50 + 10 waiting-list teams announced** | Watch MU CSE Society channels |
| 25–27 Nov | Final registration + payment **BDT 3,099/team** | Only if selected |
| 4 Dec, 8:30 AM | Check-in at Metropolitan University, Sylhet (ID verification) | |
| 4 Dec, 10:00 AM | **NEW challenge revealed** — coding starts | |
| 4 Dec, 4 PM / 10 PM | Judging checkpoints 1 & 2 | |
| 5 Dec, 8:00 AM | Code freeze → 8–10 AM final evaluation | |
| 5 Dec, 10:00–10:30 AM | **Top 15 announced** → 3-min presentations + awards | |

**What to do TODAY (whichever situation you're in):**
- **If you already filled the form** → finish the remaining submission items (video!) and submit before midnight.
- **If you have NOT submitted yet** → call the coordinators immediately and ask for a late slot given the website still shows the 22 Nov deadline:
  - Sumit Debnath (Lead Coordinator): **+880 1784-266446**, sumitpritom54@gmail.com
  - Ratul Saha Roy (Coordinator): **+880 1795-908863**, ratulroy8863@gmail.com
  - Also join the WhatsApp group (link on the site) — leaders must join **before** filling the form.

---

## 1. Preliminary submission pack (what the form requires)

| # | Item | Status | Owner | Notes |
|---|---|---|---|---|
| 1 | Team: 3–4 enrolled undergrads, one leader | ✅ (4 members) | Adeel | Cross-university allowed; each person may join only ONE team; membership changes after confirmation need organizer approval |
| 2 | Track selection | ✅ CyberTech & Digital Trust (Track 07 of 10) | Adeel | SignWise fits the track description exactly (online safety, privacy, digital trust) |
| 3 | Proposal PDF ≤ 3 pages | ✅ Ready — `SignWise_Project_Proposal.pdf` is 2 pages and covers all 5 required sections (problem, solution, users/impact, innovation/feasibility, business model) | Shreya | Re-export once more with any final tweaks; check it opens on a phone |
| 4 | **Leader's GitHub profile URL** | ❓ Adeel | Adeel | Judges use it as *supporting evidence of technical experience* — polish it (§2 below) |
| 5 | **Idea Presentation Video ≤ 5 min** | ❌ **This is your missing piece — shoot today** | All (script in Appendix A) | Over 5 minutes OR missing mandatory content **may be rejected**. Introduce all 4 members + roles. No prototype or editing needed — clear audio is enough |
| 6 | Every member's **phone number** | ❓ Collect from Naimur, Prottoy, Shreya | Adeel | Keep them handy while filling the form |
| 7 | Video link (Google Drive, accessible) | ❌ After upload | Shreya | Set **"Anyone with the link → Viewer"** and TEST the link in an incognito window before submitting |

**Submission process:** leader joins WhatsApp group → leader fills the official form → attach PDF + GitHub URL + video link + phone numbers. Source: rulebook §3.3 and the site's "Submission Process" doc.

---

## 2. Adeel's GitHub polish (30–60 min, do today)

The rulebook says profiles "may be considered as supporting evidence of technical experience."

- [ ] Real name + clear avatar + short bio ("Full-stack & AI · Team Pokemon · AI Builders Hackathon 2026") + location
- [ ] Push the SignWise repo (`signwise/`) to `github.com/<you>/signwise` — README already polished; add 2–3 screenshots of the UI to the README
- [ ] Add repo topics: `bangla`, `gemini`, `ocr`, `legal-tech`, `fraud-detection`, `nextjs`
- [ ] Add MIT LICENSE file to the repo
- [ ] **Pin** SignWise + your best 2–3 repos on the profile
- [ ] If possible, have Naimur/Prottoy make a few visible commits too (shows teamwork)
- [ ] Test: open the profile + repo in an incognito window — everything public?

---

## 3. If selected (25–27 Nov) — logistics to plan NOW

- [ ] **Payment BDT 3,099 per team** (≈ 775৳ each) within the 25–27 Nov window — *miss it and your slot goes to the waiting list*
- [ ] Final member details + **T-shirt sizes** + attendance confirmation
- [ ] **Travel Chattogram → Sylhet, all 4 together** — book on 25 Nov when selected. Target: arrive in Sylhet by **3 Dec evening** (check-in is 8:30 AM on 4 Dec; don't risk a morning journey)
- [ ] Accommodation for 3 Dec night if the bus/train timing requires it
- [ ] **ALL 4 must be physically present for all 24 hours** — remote participation is strictly prohibited; exceptions only via advance organizer approval. If anyone (job, family, exams) might not make it, resolve it BEFORE 25 Nov or request approval early
- [ ] Every member carries a **valid student ID / admit card** — ID verification happens at check-in

## 4. What to pack (rulebook §10.3 + common sense)

- [ ] Laptops + chargers — **one power socket per table only**, so a **multi-plug is mandatory**
- [ ] All adapters (esp. **USB-C/Ethernet if you use Macs or need LAN** — they provide Wi-Fi *and* LAN)
- [ ] **Personal mobile hotspot** as internet backup (rulebook explicitly recommends this)
- [ ] Power bank, extension lead, mouse, headphones
- [ ] The **demo phone** ( SignWise installed/opened beforehand), its charger + cable
- [ ] Student IDs (all 4), some cash (bKash may be flaky on venue Wi-Fi), water bottle
- [ ] Organizers provide: meals both days, swag pack, rest facilities, first aid, security

---

## 5. 🧠 The BIG strategic fact: **you will NOT build SignWise at the finale**

Rulebook §3.3/§5.3/Q10 (stated three times — they mean it):

> *Preliminary ideas are used only for team screening. The Grand Finale features a **completely new and independent problem statement**, revealed 4 Dec at 10:00 AM.*

So SignWise's job is **to get you selected and to make your team faster than everyone else**. Prepare a Speed Kit, not a finished product:

### 5.1 Speed Kit — what you bring to the table (legal under rulebook §6.3)
> *"Existing libraries, frameworks, and reusable components are permitted with proper attribution."*

- [ ] **Patterns, not products:** your schema-first pipeline (`normalize → validate → rules → score`), caching layer, Bangla UI components (tabs, cards, result layout), print/PDF view — re-creatable in hours on any topic
- [ ] **Prompt library:** your Gemini system-instruction + structured-output (`responseSchema`) recipe — works for ANY document/message analysis problem they throw
- [ ] **Rule-engine template:** `lib/rules.ts` as a fill-in-the-blanks template (rule → quote → severity → scorer)
- [ ] **Tooling muscle-memory:** repo → Vercel deploy in 10 minutes; corpus-test discipline (`npm run corpus`); the OCR test script
- [ ] **Roles rehearsed:** Adeel = architecture/AI/pipeline; Naimur = all UI; Prottoy = data/cache/checkpoint prep; Shreya = research, corpus, pitch, timekeeper
- [ ] **Attribution line ready:** put a `ACKNOWLEDGEMENTS` note in the finale repo: "scaffold patterns adapted from our pre-hackathon project signwise (our own work)"

### 5.2 Rules to respect at the finale (don't get disqualified)
- Create a **dedicated new GitHub repo at the start** of the finale and commit meaningfully throughout — judges check development evidence
- No pre-built competition project, no no-code as the primary method, be ready to **explain every line** you show
- AI tools/LLMs/APIs are **fully permitted** (§6.1) — use Gemini coding assistants openly
- Cloud deploy optional — **local demo accepted** (Q6)
- Code freeze 8:00 AM sharp; the final presentation must show the project **as it was at freeze**

## 6. 24-hour game plan (from our 2-day plan, compressed to their checkpoints)

**Scoring = Development 85 + Presentation 15.** Marks: Functionality 20 · Feature quality 15 · UI/UX 15 · AI integration 15 · Teamwork/time 10 · Innovation 5 · Relevance 5.
→ **Working features + clean UI beat novelty.** UI/UX (15) is worth as much as AI integration — do not let Naimur's design time get eaten.

| Window | Goal | Checkpoint focus |
|---|---|---|
| 10:00–11:00 | Read problem ×3, pick the NARROWEST demoable scope, freeze data schema + user story | — |
| 11:00–16:00 | End-to-end skeleton: pipeline + minimal UI + repo with real commits | **CP-1 (4 PM):** problem understanding, planning, initial development |
| 16:00–22:00 | **Core functionality complete** — the thing you'd demo if everything else fails | **CP-2 (10 PM):** core functionality & technical progress |
| 22:00–04:00 | Polish: UI/UX pass, edge cases, AI-integration explanation, checkpoint demos rehearsed | — |
| 04:00–08:00 | Freeze prep: README, demo data pre-cached, backup screen recording, **3-min presentation draft** | **Code freeze 8 AM:** feature completion, integration, testing |
| 8:00–10:30 | Final evaluation (judges walk around) — demo live calmly | Top 15 announced 10:30 |
| If Top 15 | **3-min presentation + 2-min Q&A** — rehearse during hour 20–22, not after | Show the frozen build only |

---

## 7. Official links & contacts

| Resource | Link |
|---|---|
| Hackathon page | https://www.mucsefest.com/hackathon |
| Official Rulebook (PDF) | https://drive.google.com/uc?export=download&id=1Q7qYgzuIZD05WvfW4A1caG2knpO8P7m7 |
| WhatsApp group (leader joins first) | linked on the hackathon page |
| Lead Coordinator — Sumit Debnath | +880 1784-266446 · sumitpritom54@gmail.com |
| Coordinator — Ratul Saha Roy | +880 1795-908863 · ratulroy8863@gmail.com |
| General | csesociety@metrouni.edu.bd |

Evaluation criteria for selection (rulebook §3.4): problem relevance, innovation, feasibility, proposed AI approach, expected impact, presentation quality, **team preparedness** — the video + GitHub profile carry "preparedness," so don't rush them.

---

## Appendix A — 5-minute video script (shoot today)

**Format:** one presenter (Adeel) OR each member speaks their segment; phone landscape, quiet room; slides on screen for middle sections are fine. Target **4:30** — never over 5:00. Bangla is fine; keep English for technical terms.

| Time | Segment (rulebook order) | Script beats |
|---|---|---|
| 0:00–0:35 | **Introductions** | "আমরা Team Pokemon…" Each member: name, university, role — Adeel (leader, backend+frontend+AI), Naimur (MERN/frontend), Prottoy (database), Shreya (research & auditing). Show each face on screen. |
| 0:35–1:20 | **Problem** | প্রতি বছর লক্ষাধিক বাংলাদেশি বিদেশে কাজে যান। দালাল ফেসবুক/হোয়াটসঅ্যাপে খোঁজে, অগ্রিম টাকা বিকাশে চায়, যে কাগজ দেয় তা আসল চুক্তি নয়। বাসা ভাড়া আর ফ্রিল্যান্স চুক্তিতেও একই গল্প — আইনি ইংরেজি, লুকানো শর্ত, কোনো প্রমাণ নেই। যে মুহূর্তে মানুষ টাকা দেয় বা সই করে, সেই মুহূর্তে কেউ পাশে দাঁড়িয়ে বলে না — "আগে এটা চেক করো।" |
| 1:20–2:20 | **Solution** | SignWise — মোবাইল-ফার্স্ট, বাংলা-ফার্স্ট ওয়েব অ্যাপ। ছবি/PDF/মেসেজ দিলে পাওয়া যায়: ঝুঁকির স্তর, সমস্যাযুক্ত শর্ত যেখান থেকে এসেছে **সেই লাইনসহ**, প্রতারণার সংকেত, টাকা দেওয়ার আগে অফিশিয়াল যাচাই-তালিকা (BMET/RAIMS লিঙ্ক), প্রস্তুত প্রশ্নাবলি, আর প্রমাণ-ফাইল। এটি আইনজীবী নয় — এটি সতর্ক করে এবং সরকারি উৎসে পাঠায়। |
| 2:20–3:20 | **Solution workflow** (concept only — no prototype needed) | ব্যবহারকারী ডকুমেন্ট টাইপ বাছে → ছবি তোলে বা লেখা পেস্ট করে → আমাদের pipeline: একটি multimodal AI call ছবি পড়ে structured JSON বের করে → **কোডে লেখা ২০+ নিয়ম চূড়ান্ত রেড-ফ্ল্যাগ সিদ্ধান্ত নেয়** → ফলাফল সহজ বাংলায়, প্রতিটি সতর্কবার্তার সাথে মূল লাইনের quote। |
| 3:20–4:05 | **AI approach** | Google AI Studio (Gemini) multimodal extraction, structured output; deterministic rule engine in TypeScript so results are auditable, not just "AI opinion"; privacy: NID/passport masked before the model call, nothing stored by default; caching keeps API cost near zero; ভবিষ্যতে: self-hosted open-source Bangla OCR (আমরা Baidu Unlimited-OCR বাংলায় 0.63% error rate-এ validate করেছি), Telegram bot, NGO dashboard। |
| 4:05–4:45 | **Impact & next steps** | বিনামূল্যে শ্রমিক ও পরিবারের জন্য; সাস্টেইনেবিলিটি: NGO/হেল্প-ডেস্ক প্ল্যান + গ্র্যান্ট; পরের ধাপ: লোকাল হেল্প-ডেস্কের সাথে পাইলট। "আমরা শুধু আইডিয়া নই — আমাদের working scaffold প্রস্তুত। আমাদের সুযোগ দিন, আমরা বানাবো।" |

**After shooting:** upload to Google Drive → share "Anyone with link: Viewer" → open in incognito to verify → keep the link ready for the form.

---

## Appendix B — quick task split for today

| Who | Task |
|---|---|
| **Adeel** | GitHub polish (§2) → WhatsApp group → fill/complete the form with all items |
| **Naimur** | Shoot the video with Adeel (script Appendix A); collect phone numbers |
| **Prottoy** | Review proposal PDF one final time; prepare payment plan (3,099 ÷ 4) + travel research for Sylhet |
| **Shreya** | Video upload + link test; prepare the "Speed Kit" checklist from repo docs into a printed cheat-sheet for Dec 4 |

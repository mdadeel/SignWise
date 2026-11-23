# 🗂️ Golden Corpus — SignWise-এর টেস্ট ডকুমেন্ট সেট

Owner: **Shreya** (samples + expected results) with **Prattoy** (runner).

এটাই SignWise-এর টেস্ট স্যুট: প্রতিটি স্যাম্পল ফাইলে আছে—

1. `source_text` — বাস্তবসম্মত ডকুমেন্টের লেখা (স্ক্যাম ও ক্লিন দুটোই দরকার)
2. `fields` — হাতে-লেবেল করা extraction (LLM ছাড়াই রুল টেস্ট চালানোর জন্য)
3. `expected` — কোন risk level আসবে, কোন কোন rule জ্বলবে (`must_flag`), কোনগুলো জ্বলবে না (`must_not_flag`)

```bash
npm run corpus
```

প্রতিটি নতুন rule চালুর আগে করপাসে অন্তত ১টি positive ও ১টি negative স্যাম্পল যোগ করতে হবে।
Phase 2 target: **৩০+ স্যাম্পল** (৪+ দেশ/প্যাটার্ন কভার করে)।

⚠️ স্যাম্পলের ফোন/ওয়ালেট নম্বর বানানো (01700000000 ধাঁচের) — বাস্তব কারও নম্বর কখনো ব্যবহার করা যাবে না।

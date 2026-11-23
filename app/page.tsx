"use client";

import { useState } from "react";
import ResultView from "./components/ResultView";
import type { AnalysisResult } from "@/lib/types";

type DocType = "job_offer" | "rental";

const TABS: { id: DocType; label: string; hint: string }[] = [
  { id: "job_offer", label: "বিদেশে চাকরির অফার", hint: "অফার লেটার, এজেন্সির মেসেজ, ভিসা পেপার" },
  { id: "rental", label: "বাসা ভাড়ার চুক্তি", hint: "ভাড়ার চুক্তি, মালিকের লিখিত শর্ত" }
];

export default function Home() {
  const [docType, setDocType] = useState<DocType>("job_offer");
  const [text, setText] = useState("");
  const [image, setImage] = useState<{ base64: string; mime: string; name: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  function onFile(file: File | null) {
    setError("");
    if (!file) return setImage(null);
    if (!/^image\//.test(file.type)) {
      setError("শুধু ছবি (JPG/PNG) দিন। PDF আপলোড পরের ধাপে আসছে।");
      return;
    }
    if (file.size > 3.5 * 1024 * 1024) {
      setError("ছবিটা ৩.৫ মেগাবাইটের কম দিন (ক্যামেরা সেটিংসে সাইজ ছোট করুন)।");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const base64 = dataUrl.split(",")[1] ?? "";
      setImage({ base64, mime: file.type, name: file.name });
    };
    reader.readAsDataURL(file);
  }

  async function onAnalyze() {
    setError("");
    if (!text.trim() && !image) {
      setError("লেখা পেস্ট করুন বা ডকুমেন্টের ছবি দিন।");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          docType,
          text: text.trim() || undefined,
          imageBase64: image?.base64,
          imageMime: image?.mime
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error_bn || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      } else {
        setResult(data.analysis as AnalysisResult);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setError("ইন্টারনেট সমস্যা। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  const active = TABS.find((t) => t.id === docType)!;

  return (
    <main className="mx-auto max-w-2xl px-4 pb-16">
      {/* header */}
      <header className="pt-8 pb-6 text-center">
        <h1 className="text-3xl font-bold text-teal-800">SignWise</h1>
        <p className="mt-2 text-base text-stone-600">
          টাকা দেওয়ার আগে। সই করার আগে। আপনার অধিকার জানুন।
        </p>
      </header>

      {result && <ResultView result={result} onReset={() => setResult(null)} />}

      {/* input card */}
      <section className="card mt-2">
        <div className="flex rounded-lg border border-stone-200 bg-stone-100 p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setDocType(t.id)}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                docType === t.id ? "bg-white text-teal-800 shadow" : "text-stone-500"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-stone-500">{active.hint}</p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          className="mt-3 w-full rounded-lg border border-stone-300 bg-white p-3 text-base outline-none focus:border-teal-600"
          placeholder={
            docType === "job_offer"
              ? "এজেন্সির মেসেজ বা অফার লেটারের লেখা এখানে পেস্ট করুন…"
              : "ভাড়ার চুক্তির শর্ত এখানে পেস্ট করুন…"
          }
        />

        <label className="mt-3 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-stone-300 px-3 py-4 text-sm text-stone-500 hover:border-teal-600">
          {image ? `📷 ${image.name} (ট্যাপ করে বদলান)` : "📷 অথবা ডকুমেন্টের ছবি দিন"}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          />
        </label>

        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button onClick={onAnalyze} disabled={loading} className="btn-primary mt-4">
          {loading ? "বিশ্লেষণ চলছে… (১০–২০ সেকেন্ড)" : "বিশ্লেষণ করুন"}
        </button>
      </section>

      <p className="mt-4 text-center text-xs text-stone-400">
        SignWise আইনি পরামর্শ দেয় না — ঝুঁকির সংকেত দেয়। চূড়ান্ত যাচাই সরকারি উৎসে করুন।
        <br />
        আপনার লেখা ডিফল্টভাবে সংরক্ষণ করা হয় না।
      </p>
    </main>
  );
}

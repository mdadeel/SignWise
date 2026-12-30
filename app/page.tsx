"use client";

import { useState } from "react";
import ResultView from "./components/ResultView";
import { MAX_INPUT_BYTES, blobToBase64, pickUpload, shrinkImage } from "@/lib/image";
import { ALLOWED_IMAGE_MIME } from "@/lib/validate";
import type { AnalysisResult, DocType } from "@/lib/types";

const TABS: { id: DocType; label: string }[] = [
  { id: "job_offer", label: "বিদেশে কাজের অফার" },
  { id: "rental", label: "বাসা ভাড়ার চুক্তি" }
];

export default function Home() {
  const [docType, setDocType] = useState<DocType>("job_offer");
  const [text, setText] = useState("");
  const [image, setImage] = useState<{ base64: string; mime: string; name: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  async function onFile(file: File | null) {
    setError("");
    if (!file) return setImage(null);
    if (!/^image\//.test(file.type)) {
      setError("শুধু ছবি (JPG/PNG) দিন। PDF আপলোড পরের ধাপে আসছে।");
      return;
    }
    if (file.size > MAX_INPUT_BYTES) {
      setError("ছবিটা ১৫ মেগাবাইটের কম দিন (ক্যামেরা সেটিংসে সাইজ ছোট করুন)।");
      return;
    }
    setPreparing(true);
    try {
      // Shrink in the browser so the upload fits the server's body limit.
      const shrunk = await shrinkImage(file);
      const originalOk = (ALLOWED_IMAGE_MIME as readonly string[]).includes(file.type.toLowerCase());
      // The original is only a candidate when the server accepts its type.
      const chosen = pickUpload<Blob>(originalOk ? file : null, shrunk);
      if (!chosen) {
        setError("ছবিটা ছোট করা যায়নি। JPG বা PNG ছবি দিন, অথবা ক্যামেরা সেটিংসে সাইজ ছোট করুন।");
        return;
      }
      const base64 = await blobToBase64(chosen);
      setImage({ base64, mime: chosen === file ? file.type.toLowerCase() : "image/jpeg", name: file.name });
    } catch {
      setError("ছবিটা পড়া যায়নি। অন্য একটি ছবি দিন।");
    } finally {
      setPreparing(false);
    }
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

  return (
    <main className="mx-auto my-auto w-full max-w-2xl px-4 py-8">
      <header className="pt-4 pb-6 text-center">
        <h1 className="text-3xl font-bold text-brand">SignWise</h1>
        <p className="mt-2 text-base text-ink-secondary">
          টাকা দেওয়ার আগে। সই করার আগে। আপনার অধিকার জানুন।
        </p>
      </header>

      {result && <ResultView result={result} onReset={() => setResult(null)} />}

      <section className="card mt-2">
        <div className="flex rounded-lg border border-border bg-subtle p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDocType(t.id)}
              className={`flex-1 min-h-[44px] rounded-md px-3 py-2 text-center text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-1 ${
                docType === t.id ? "bg-surface text-brand-strong shadow-sm" : "text-ink-muted hover:text-ink-secondary"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <p className="mt-2 text-center text-sm text-ink-muted leading-relaxed">
          অফার লেটার, এজেন্সির মেসেজ বা ভিসার কাগজ, লেখা পেস্ট করুন বা ছবি দিন।
        </p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          className="mt-3 w-full rounded-lg border border-border bg-surface p-3 text-base text-ink outline-none placeholder:text-ink-faint focus:border-border-strong focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-1 leading-relaxed"
          placeholder={
            docType === "job_offer"
              ? "এখানে লেখা পেস্ট করুন…"
              : "ভাড়ার চুক্তির শর্ত এখানে পেস্ট করুন…"
          }
        />

        <label className="mt-3 flex min-h-[44px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border-strong p-3 text-center text-sm text-ink-secondary hover:border-brand hover:text-ink transition-colors duration-150 focus-within:ring-2 focus-within:ring-focus-ring focus-within:ring-offset-1">
          <span className="font-medium">{image ? `${image.name} (ট্যাপ করে বদলান)` : "অথবা ডকুমেন্টের ছবি দিন"}</span>
          <span className="text-sm text-ink-muted">(JPG/PNG, বড় ছবি পাঠানোর আগে ছোট করা হয়)</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          />
        </label>

        {error && (
          <p className="mt-3 rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-sm font-medium text-danger-text">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={onAnalyze}
          disabled={loading || preparing}
          className="btn-primary mt-4 min-h-[44px]"
        >
          {preparing ? "ছবি প্রস্তুত হচ্ছে…" : loading ? "বিশ্লেষণ চলছে… (১০–২০ সেকেন্ড)" : "বিশ্লেষণ করুন"}
        </button>
      </section>

      <footer className="mt-4 text-center text-sm text-ink-muted leading-relaxed">
        <p>SignWise আইনি পরামর্শ দেয় না, ঝুঁকির সংকেত দেয়। চূড়ান্ত যাচাই সরকারি উৎসে করুন।</p>
        <p className="mt-1">
          লেখা ও ছবি পড়ার জন্য Google Gemini-তে পাঠানো হয়; পেস্ট করা লেখার NID ও পাসপোর্ট নম্বর আগেই ঢেকে দেওয়া হয়।
        </p>
        <p className="mt-1">
          ছবি সংরক্ষণ করা হয় না। নম্বর ঢাকা বিশ্লেষণ ফলাফল ক্যাশে রাখা হয়, আর উচ্চ ঝুঁকির ডকুমেন্টের ওয়ালেট ও লাইসেন্স নম্বর গণনা করা হয়।
        </p>
      </footer>
    </main>
  );
}

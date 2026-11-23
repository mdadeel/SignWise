"use client";

import { useEffect, useState } from "react";
import { DISCLAIMER_BN } from "@/lib/content";
import type { AnalysisResult } from "@/lib/types";

// A printable summary to take to BMET, the police or legal aid. The PDF comes
// from the browser print dialog. Owner: Naimur; scope for timeline/uploads is in docs/.

export default function EvidencePage() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("signwise-analysis");
      if (raw) setResult(JSON.parse(raw) as AnalysisResult);
    } catch {
      setResult(null);
    }
    setReady(true);
  }, []);

  if (!ready) return <main className="mx-auto max-w-2xl p-8 text-center text-sm text-ink-muted">লোড হচ্ছে…</main>;

  if (!result) {
    return (
      <main className="mx-auto max-w-2xl p-8 text-center">
        <p className="text-base text-ink-secondary">আগে একটি ডকুমেন্ট বিশ্লেষণ করুন, তারপর প্রমাণ ফাইল তৈরি করা যাবে।</p>
        <a
          href="/"
          className="mt-4 inline-block text-base font-semibold text-brand underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-1 rounded"
        >
          ← বিশ্লেষণ পাতায় ফিরে যান
        </a>
      </main>
    );
  }

  const date = new Date(result.created_at).toLocaleString("bn-BD");

  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <div className="no-print mb-6 flex items-center justify-between">
        <a
          href="/"
          className="inline-flex min-h-[44px] items-center text-base font-semibold text-brand underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-1 rounded"
        >
          ← ফিরে যান
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[44px] rounded-xl bg-brand px-4 py-2 text-base font-semibold text-on-brand transition-colors duration-150 hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-1"
        >
          প্রিন্ট / PDF সেভ করুন
        </button>
      </div>

      <article className="card p-6">
        <header className="border-b border-border pb-4 text-center">
          <h1 className="text-2xl font-bold text-brand">SignWise প্রমাণ ফাইল</h1>
          <p className="mt-1 text-sm text-ink-muted">
            রেফারেন্স: {result.id} · তারিখ: {date}
          </p>
        </header>

        <section className="mt-4">
          <p className="text-base text-ink-secondary">
            ডকুমেন্টের ধরন: <b className="font-semibold text-ink">{result.doc_type === "rental" ? "বাসা ভাড়ার চুক্তি" : "বিদেশি চাকরির অফার"}</b>
          </p>
          <p className="mt-1 text-base text-ink-secondary">
            ঝুঁকির স্তর:{" "}
            <b
              className={`font-semibold ${
                result.risk.level === "high"
                  ? "text-danger-text"
                  : result.risk.level === "medium"
                  ? "text-warning-text"
                  : "text-success-text"
              }`}
            >
              {result.risk.level === "high" ? "উচ্চ" : result.risk.level === "medium" ? "মাঝারি" : "কম"}
            </b>{" "}
            <span className="text-sm text-ink-muted">
              (HIGH {result.risk.counts.HIGH} · MEDIUM {result.risk.counts.MEDIUM} · LOW {result.risk.counts.LOW})
            </span>
          </p>
        </section>

        <section className="mt-4">
          <h2 className="text-lg font-bold text-ink">যেসব শর্ত/সংকেত ধরা পড়েছে</h2>
          <ol className="mt-2 list-decimal space-y-2 pr-4 text-base text-ink-secondary leading-relaxed">
            {result.flags.map((f) => (
              <li key={f.rule_id}>
                <b className="font-semibold text-ink">{f.title_bn}</b>{" "}
                <span className="text-sm font-semibold text-ink-muted">[{f.severity}]</span>
                {f.quote ? <> — “{f.quote}”</> : null}
              </li>
            ))}
            {result.flags.length === 0 && <li>কোনো নিয়ম ভাঙা পড়েনি।</li>}
          </ol>
        </section>

        {result.known_flags.length > 0 && (
          <section className="mt-4 rounded-lg border border-danger/30 bg-danger-soft p-3">
            <h2 className="text-base font-bold text-danger-text">সতর্ক-তালিকায় থাকা নম্বর</h2>
            <ul className="mt-2 list-disc pr-4 text-base text-danger-text">
              {result.known_flags.map((k) => (
                <li key={k.identifier}>
                  {k.identifier} — {k.count} বার ফ্ল্যাগ
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-4">
          <h2 className="text-lg font-bold text-ink">বিশ্লেষণের সময় পড়া লেখা (মুখ্য অংশ)</h2>
          <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-subtle p-3 text-sm text-ink-secondary font-bangla leading-relaxed">
            {result.raw_text_display}
          </pre>
        </section>

        <footer className="mt-4 border-t border-border pt-3 text-xs text-ink-muted leading-relaxed">
          {DISCLAIMER_BN} · SignWise কোনো আইনি রায় দেয় না; এই ফাইল সাক্ষ্য-প্রমাণ সংগঠনের সহায়ক হিসেবে তৈরি।
        </footer>
      </article>

      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body, article, section, header, footer, div, p, span, li, pre, b, h1, h2, h3, h4 {
            background: white !important;
            color: black !important;
            border-color: #d1d5db !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </main>
  );
}

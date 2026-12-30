"use client";

import { useEffect, useState } from "react";
import { DISCLAIMER_BN } from "@/lib/content";
import { maskIdentifier } from "@/lib/mask";
import type { AnalysisResult } from "@/lib/types";

// A printable summary to take to BMET, the police or legal aid. The PDF comes
// from the browser print dialog. Owner: Naimur; scope for timeline/uploads is in docs/.

const SEV_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  HIGH: { bg: "bg-danger-soft", text: "text-danger-text", label: "মারাত্মক" },
  MEDIUM: { bg: "bg-warning-soft", text: "text-warning-text", label: "সতর্কতা" },
  LOW: { bg: "bg-subtle", text: "text-ink-secondary", label: "খেয়াল করুন" }
};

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

  if (!ready) {
    return (
      <main className="mx-auto max-w-3xl p-8 text-center text-sm text-ink-muted">
        লোড হচ্ছে…
      </main>
    );
  }

  if (!result) {
    return (
      <main className="mx-auto max-w-3xl p-8 text-center">
        <p className="text-base text-ink-secondary">
          আগে একটি ডকুমেন্ট বিশ্লেষণ করুন, তারপর প্রমাণ ফাইল তৈরি করা যাবে।
        </p>
        <a
          href="/"
          className="mt-4 inline-flex min-h-[44px] items-center text-base font-semibold text-brand underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-1 rounded"
        >
          ← বিশ্লেষণ পাতায় ফিরে যান
        </a>
      </main>
    );
  }

  const date = new Date(result.created_at).toLocaleString("bn-BD");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <a
          href="/"
          className="inline-flex min-h-[44px] items-center text-base font-semibold text-brand underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-1 rounded"
        >
          ← ফিরে যান
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[44px] rounded-xl bg-brand px-5 py-2 text-base font-semibold text-on-brand transition-colors duration-150 hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-1"
        >
          প্রিন্ট বা PDF সেভ করুন
        </button>
      </div>

      <article className="card p-6 md:p-8 bg-surface border border-border">
        {/* Document Header */}
        <header className="border-b border-border pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                SignWise সাক্ষ্য ও যাচাই সারসংক্ষেপ
              </span>
              <h1 className="text-2xl md:text-3xl font-bold text-brand">
                SignWise প্রমাণ ফাইল
              </h1>
            </div>
            <div className="text-left sm:text-right">
              <span className="inline-block rounded-md bg-subtle px-2.5 py-1 text-xs font-semibold text-ink-secondary">
                রেফারেন্স: {result.id}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-lg bg-subtle p-3.5 text-sm text-ink-secondary">
            <div>
              <span className="text-ink-muted">নথির ধরন: </span>
              <b className="font-semibold text-ink">
                {result.doc_type === "rental" ? "বাসা ভাড়ার চুক্তি" : "বিদেশে কাজের অফার"}
              </b>
            </div>
            <div>
              <span className="text-ink-muted">যাচাইয়ের তারিখ ও সময়: </span>
              <b className="font-semibold text-ink">{date}</b>
            </div>
          </div>
        </header>

        {/* Risk Assessment Summary */}
        <section className="mt-6">
          <h2 className="text-lg font-bold text-ink">১. সামগ্রিক ঝুঁকি মূল্যায়ন</h2>
          <div
            className={`mt-3 rounded-lg border p-4 ${
              result.risk.level === "high"
                ? "border-danger/30 bg-danger-soft"
                : result.risk.level === "medium"
                ? "border-warning/30 bg-warning-soft"
                : "border-success/30 bg-success-soft"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block h-3 w-3 rounded-full ${
                    result.risk.level === "high"
                      ? "bg-danger"
                      : result.risk.level === "medium"
                      ? "bg-warning"
                      : "bg-success"
                  }`}
                />
                <span
                  className={`text-lg font-bold ${
                    result.risk.level === "high"
                      ? "text-danger-text"
                      : result.risk.level === "medium"
                      ? "text-warning-text"
                      : "text-success-text"
                  }`}
                >
                  {result.risk.level === "high" ? "উচ্চ ঝুঁকি" : result.risk.level === "medium" ? "মাঝারি ঝুঁকি" : "ঝুঁকি কম"}
                </span>
              </div>
              <span className="text-xs sm:text-sm font-semibold text-ink-secondary">
                HIGH {result.risk.counts.HIGH} · MEDIUM {result.risk.counts.MEDIUM} · LOW {result.risk.counts.LOW}
              </span>
            </div>
            <p className="mt-2 text-sm md:text-base text-ink leading-relaxed">
              {result.risk.summary_bn}
            </p>
          </div>
        </section>

        {/* Detailed Flags */}
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">২. চিহ্নিত ঝুঁকির বিবরণ ({result.flags.length})</h2>
          </div>

          {result.flags.length > 0 ? (
            <div className="mt-3 space-y-3">
              {result.flags.map((f, i) => {
                const sev = SEV_STYLE[f.severity] || SEV_STYLE.LOW;
                return (
                  <div
                    key={f.rule_id}
                    className="break-inside-avoid rounded-lg border border-border bg-surface p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-ink">
                        {i + 1}. {f.title_bn}
                      </h3>
                      <span
                        className={`shrink-0 rounded px-2 py-0.5 text-xs font-bold ${sev.bg} ${sev.text}`}
                      >
                        {sev.label}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm md:text-base text-ink-secondary leading-relaxed">
                      {f.reason_bn}
                    </p>

                    {f.quote && (
                      <div className="mt-2.5 rounded border-l-2 border-border-strong bg-subtle p-2.5 text-sm italic text-ink-secondary leading-relaxed">
                        <span className="font-semibold not-italic text-ink-muted">লেখায় উদ্ধৃতি: </span>
                        “{f.quote}”
                      </div>
                    )}

                    <p className="mt-2.5 text-sm md:text-base font-semibold text-brand-strong leading-relaxed">
                      <span className="font-bold text-ink">কী করবেন: </span>
                      {f.fix_hint_bn}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-3 rounded-lg border border-border bg-subtle p-4 text-base text-ink-secondary leading-relaxed">
              কোনো স্পষ্ট নিয়ম ভাঙা পড়েনি। তবু লিখিত চুক্তি ও আনুষ্ঠানিক রসিদ ছাড়া কোনো অর্থ দেবেন না।
            </div>
          )}
        </section>

        {/* Known Watchlist Matches */}
        {result.known_flags.length > 0 && (
          <section className="mt-6 break-inside-avoid rounded-lg border border-danger/30 bg-danger-soft p-4">
            <h2 className="text-base font-bold text-danger-text">৩. সতর্ক-তালিকায় থাকা নম্বর</h2>
            <ul className="mt-2 list-disc space-y-1 pr-4 text-sm md:text-base text-danger-text leading-relaxed">
              {result.known_flags.map((k, i) => (
                <li key={`${k.kind}-${i}`}>
                  {k.kind === "wallet" ? "মোবাইল ওয়ালেট নম্বর" : "লাইসেন্স নম্বর"} <b className="font-bold">{maskIdentifier(k.identifier)}</b>, আগে {k.count} বার ফ্ল্যাগ হয়েছে
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Extracted Raw Text */}
        <section className="mt-6 break-inside-avoid">
          <h2 className="text-lg font-bold text-ink">
            {result.known_flags.length > 0 ? "৪. মূল নথির পাঠ্য" : "৩. মূল নথির পাঠ্য"}
          </h2>
          <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-subtle p-3 text-xs md:text-sm text-ink-secondary font-bangla leading-relaxed print:max-h-none print:overflow-visible">
            {result.raw_text_display}
          </pre>
        </section>

        {/* Legal Disclaimer & Sign-off */}
        <footer className="mt-6 border-t border-border pt-4 break-inside-avoid">
          <p className="text-xs text-ink-muted leading-relaxed">
            {DISCLAIMER_BN} এই প্রমাণ ফাইলটি অভিবাসন কর্তৃপক্ষ (BMET), আইনি সহায়তা সংস্থা বা সংশ্লিষ্ট দপ্তরে প্রাথমিক অভিযোগ ও সাক্ষ্য উপস্থাপনের উদ্দেশ্যে সংকলিত।
          </p>

          <div className="mt-8 grid grid-cols-2 gap-8 text-xs text-ink-muted">
            <div className="pt-6 border-t border-dashed border-border-strong text-center">
              আবেদনকারীর স্বাক্ষর ও তারিখ
            </div>
            <div className="pt-6 border-t border-dashed border-border-strong text-center">
              গ্রহণকারী কর্মকর্তার স্বাক্ষর ও সিল
            </div>
          </div>
        </footer>
      </article>

      <style jsx global>{`
        @media print {
          @page {
            margin: 12mm 15mm;
            size: A4 portrait;
          }
          .no-print {
            display: none !important;
          }
          body {
            background: white !important;
            color: black !important;
          }
          article {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          .break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>
    </main>
  );
}

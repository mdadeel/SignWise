"use client";

import { useState } from "react";
import { DISCLAIMER_BN } from "@/lib/content";
import type { AnalysisResult, Flag } from "@/lib/types";

const RISK_STYLE: Record<string, { bar: string; dot: string; label: string }> = {
  high: { bar: "bg-red-600", dot: "bg-red-600", label: "উচ্চ ঝুঁকি" },
  medium: { bar: "bg-orange-500", dot: "bg-orange-500", label: "মাঝারি ঝুঁকি" },
  low: { bar: "bg-green-600", dot: "bg-green-600", label: "ঝুঁকি কম" }
};

const SEV_CHIP: Record<string, string> = {
  HIGH: "bg-red-100 text-red-800",
  MEDIUM: "bg-orange-100 text-orange-800",
  LOW: "bg-yellow-100 text-yellow-800"
};

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          setCopied(false);
        }
      }}
      className="min-h-[44px] shrink-0 rounded-lg border border-teal-700 px-3 py-1.5 text-xs font-semibold text-teal-800 transition-colors duration-150 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
    >
      {copied ? "কপি হয়েছে" : label || "কপি"}
    </button>
  );
}

function FlagCard({ flag }: { flag: Flag }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-base font-bold text-stone-900">{flag.title_bn}</h4>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${SEV_CHIP[flag.severity]}`}>
          {flag.severity === "HIGH" ? "মারাত্মক" : flag.severity === "MEDIUM" ? "সতর্কতা" : "খেয়াল করুন"}
        </span>
      </div>
      <p className="mt-1 text-sm text-stone-600">{flag.reason_bn}</p>
      {flag.quote && (
        <div className="quote-box">
          <span className="text-xs font-semibold text-amber-700">লেখায় যেখানে আছে:</span>
          <p className="mt-1 italic">“{flag.quote}”</p>
        </div>
      )}
      <p className="mt-2 text-sm text-teal-800">
        <span className="font-semibold">কী করবেন: </span>
        {flag.fix_hint_bn}
      </p>
    </div>
  );
}

export default function ResultView({ result, onReset }: { result: AnalysisResult; onReset: () => void }) {
  const [showRaw, setShowRaw] = useState(false);
  const style = RISK_STYLE[result.risk.level];

  function openEvidence() {
    try {
      window.sessionStorage.setItem("signwise-analysis", JSON.stringify(result));
      window.location.href = "/evidence";
    } catch {
      // Private browsing can block sessionStorage; the page still renders.
    }
  }

  return (
    <section className="space-y-4">
      <div className={`rounded-xl p-4 text-white ${style.bar}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white">
              <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
            </span>
            <span className="text-xl font-bold">{style.label}</span>
          </div>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
            HIGH {result.risk.counts.HIGH} · MEDIUM {result.risk.counts.MEDIUM} · LOW {result.risk.counts.LOW}
          </span>
        </div>
        <p className="mt-2 text-sm">{result.risk.summary_bn}</p>
      </div>

      {result.known_flags.length > 0 && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4">
          <h3 className="font-bold text-red-800">এই নম্বর আগেও সতর্ক-তালিকায় এসেছে</h3>
          <ul className="mt-2 space-y-1 text-sm text-red-700">
            {result.known_flags.map((k) => (
              <li key={k.identifier}>
                {k.kind === "wallet" ? "ওয়ালেট নম্বর" : "লাইসেন্স নম্বর"} <b>{k.identifier}</b> — আগে {k.count} বার ফ্ল্যাগ হয়েছে
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.flags.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-stone-800">যেসব জায়গায় সাবধান হোন ({result.flags.length})</h3>
          {result.flags.map((f) => (
            <FlagCard key={f.rule_id} flag={f} />
          ))}
        </div>
      ) : (
        <div className="card text-sm text-stone-600">
          কোনো নিয়ম ভাঙা পড়েনি। তবু লিখিত চুক্তি ও রসিদ ছাড়া টাকা দেবেন না।
        </div>
      )}

      {result.ai_notes.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-bold text-stone-700">আরও যা পড়েছি (AI পর্যবেক্ষণ — চূড়ান্ত রায় নয়)</h3>
          <ul className="mt-2 list-disc space-y-1 pr-4 text-sm text-stone-600">
            {result.ai_notes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="card">
        <button
          type="button"
          onClick={() => setShowRaw(!showRaw)}
          className="text-sm font-semibold text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded"
        >
          {showRaw ? "▾" : "▸"} ডকুমেন্টে যা পড়া হয়েছে (ভুল থাকলে দেখে নিন)
        </button>
        {showRaw && (
          <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-stone-100 p-3 text-xs text-stone-700">
            {result.raw_text_display}
          </pre>
        )}
      </div>

      <div className="card">
        <h3 className="text-lg font-bold text-stone-800">টাকা দেওয়ার আগে এই কাজগুলো করুন</h3>
        <ol className="mt-3 space-y-3">
          {result.checklist.map((c, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                {i + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-stone-800">{c.title_bn}</p>
                <p className="mt-0.5 text-sm text-stone-600">{c.desc_bn}</p>
                {c.url && (
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-sm font-semibold text-teal-700 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded"
                  >
                    {c.url_label || "লিঙ্ক খুলুন"}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="card">
        <h3 className="text-lg font-bold text-stone-800">তাদের এই প্রশ্নগুলো করুন</h3>
        <ul className="mt-3 space-y-2">
          {result.questions.map((q, i) => (
            <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-stone-100 px-3 py-2">
              <span className="text-sm text-stone-700">{q}</span>
              <CopyButton text={q} />
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={openEvidence}
          className="btn-primary min-h-[44px]"
        >
          প্রমাণ ফাইল (Evidence Pack) তৈরি করুন
        </button>
        <button
          type="button"
          onClick={onReset}
          className="min-h-[44px] shrink-0 rounded-xl border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-600 transition-colors duration-150 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
        >
          নতুন ডকুমেন্ট
        </button>
      </div>

      <p className="pt-2 text-center text-xs text-stone-400">{DISCLAIMER_BN}</p>
    </section>
  );
}

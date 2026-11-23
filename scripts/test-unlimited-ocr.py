#!/usr/bin/env python3
# ============================================================
# Unlimited-OCR (Baidu) Bangla feasibility tester — for SignWise.
#
# Tests baidu/Unlimited-OCR-2 via Baidu's FREE public Gradio Space
# (no GPU needed on our side). Renders a controlled Bangla
# contract image from a corpus sample, OCRs it (clean + degraded),
# and scores character error rate + critical fraud fields.
#
# Usage:
#   pip install gradio_client pillow
#   python scripts/test-unlimited-ocr.py [path/to/image.png]
#
# Baseline results (2026-11-23, corpus/ocr/):
#   clean render     CER 0.63%   (2 char errors / 316 chars)
#   degraded photo   CER 1.27%   (1 char error / 316 chars)
#   latency 14-20s/page; all 6 fraud-critical fields exact.
# Owner: Prattoy. Do NOT point this at real people's documents.
# ============================================================

import json
import re
import sys
import difflib

from gradio_client import Client, handle_file

SPACE = "baidu/Unlimited-OCR-2"

# layout markup the model emits: <BLOCK>title<LEVEL1>[x1,y1,x2,y2]<FORK>content
MARKUP = [
    (r"(?:<BLOCK>)?(?:title|text)(?:<LEVEL\d+>)?\[[^\]]*\]<FORK>", " "),
    (r"^(?:title|text)\[[^\]]*\]", " "),
    (r"<[^>]+>", ""),
    (r"\b(LEVEL\d|MERGE|FORK|PAGE|BLOCK)\b", ""),
]


def clean_output(s: str) -> str:
    for pat, rep in MARKUP:
        s = re.sub(pat, rep, s, flags=re.M)
    return s.replace("\\n", "\n")


norm = lambda s: re.sub(r"[\s।,;:!\"'()\-—.·*#<>\[\]]+", "", s)

CRITICAL_FIELDS = [  # what SignWise rules actually depend on
    "01712345678",      # wallet number (demo value)
    "১৫০০০",            # rent
    "৪৫০০০",            # advance
    "১২০",              # notice days
    "স্বয়ংক্রিয়",        # auto-renewal trigger word
    "জরিমানা",           # penalty trigger word
]


def run(image_path: str, ground_truth_path: str) -> dict:
    client = Client(SPACE, verbose=False)
    out = client.predict(
        image=handle_file(image_path),
        instruction="",       # empty = default document parsing
        mode="auto",
        max_page_tokens=20000,
        api_name="/parse_page",
    )
    text = out["text"] if isinstance(out, dict) else str(out)
    plain = clean_output(text)
    gt = open(ground_truth_path, encoding="utf-8").read()
    sm = difflib.SequenceMatcher(None, norm(gt), norm(plain))
    cer = 100 - sm.ratio() * 100
    diffs = [f"'{norm(gt)[a:b]}'->'{norm(plain)[c:d]}'"
             for t, a, b, c, d in sm.get_opcodes() if t != "equal"]
    flat = norm(plain)
    checks = {f: (f in flat) for f in CRITICAL_FIELDS}
    return {
        "image": image_path,
        "cer_percent": round(cer, 2),
        "diffs": diffs,
        "critical_fields_found": sum(checks.values()),
        "critical_fields_total": len(CRITICAL_FIELDS),
        "elapsed_s": out.get("elapsed") if isinstance(out, dict) else None,
        "ocr_text": plain,
    }


if __name__ == "__main__":
    img = sys.argv[1] if len(sys.argv) > 1 else "corpus/ocr/test_bangla_doc.png"
    gt = sys.argv[2] if len(sys.argv) > 2 else "corpus/ocr/ground_truth.txt"
    result = run(img, gt)
    print(json.dumps(result, ensure_ascii=False, indent=2)[:3000])

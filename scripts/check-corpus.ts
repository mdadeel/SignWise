// ============================================================
// Corpus runner — offline test of the rule engine (no LLM, no DB).
// Run: npm run corpus
// Owner: Prattoy. Exits non-zero if any sample fails.
// ============================================================

import fs from "fs";
import path from "path";
import { runRules, scoreFlags } from "../lib/rules";
import { normalizeExtraction } from "../lib/normalize";

interface Sample {
  id: string;
  doc_type: "job_offer" | "rental";
  source_text: string;
  fields: unknown;
  expected: { risk: "high" | "medium" | "low"; must_flag: string[]; must_not_flag: string[] };
}

const dir = path.join(process.cwd(), "corpus", "samples");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

let pass = 0;
let fail = 0;

console.log(`\nSignWise corpus — ${files.length} sample(s)\n`);
console.log("SAMPLE".padEnd(20) + "RISK (exp/act)".padEnd(18) + "FLAGS");
console.log("-".repeat(90));

for (const file of files) {
  const sample = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as Sample;
  // hand-labeled corpus fields may reference the source text instead of copying it
  const labeled = { ...(sample.fields as Record<string, unknown>), raw_text: sample.source_text };
  const fields = normalizeExtraction(labeled, sample.source_text);
  const flags = runRules({ docType: sample.doc_type, fields, rawText: fields.raw_text || sample.source_text });
  const risk = scoreFlags(flags);
  const ids = flags.map((f) => f.rule_id);

  const problems: string[] = [];

  if (risk.level !== sample.expected.risk) {
    problems.push(`risk expected ${sample.expected.risk}, got ${risk.level}`);
  }
  for (const must of sample.expected.must_flag) {
    if (!ids.includes(must)) problems.push(`${must} did NOT fire`);
  }
  for (const never of sample.expected.must_not_flag) {
    if (ids.includes(never)) problems.push(`${never} fired but must NOT`);
  }

  const ok = problems.length === 0;
  ok ? pass++ : fail++;
  console.log(
    `${(ok ? "✅ " : "❌ ") + sample.id}`.padEnd(20) +
      `${sample.expected.risk}/${risk.level}`.padEnd(18) +
      (ids.join(",") || "(none)")
  );
  for (const p of problems) console.log(`      ⚠ ${p}`);
}

console.log("-".repeat(90));
console.log(`${pass} passed, ${fail} failed\n`);
process.exit(fail > 0 ? 1 : 0);

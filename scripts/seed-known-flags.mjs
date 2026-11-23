// ============================================================
// Seed known_flags with SAMPLE data for demos.
// Run: npm run seed   (requires MONGODB_URI in .env.local)
// Owner: Prottoy.
// ⚠️ All numbers below are fake placeholders — never seed a real
// person's number. In the pilot, real reports accumulate on their own.
// ============================================================

import fs from "fs";
import path from "path";
import { MongoClient } from "mongodb";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

loadEnvLocal();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.log("MONGODB_URI is not set — nothing to seed. Add it to .env.local first.");
  process.exit(0);
}

const SEEDS = [
  { identifier: "01700000001", kind: "wallet", count: 4, note: "sample seed — fake number" },
  { identifier: "01900000002", kind: "wallet", count: 2, note: "sample seed — fake number" },
  { identifier: "RL-9999", kind: "license", count: 3, note: "sample seed — fake license" }
];

const client = new MongoClient(uri);
try {
  await client.connect();
  const col = client.db("signwise").collection("known_flags");
  for (const seed of SEEDS) {
    await col.updateOne(
      { identifier: seed.identifier },
      { $set: { kind: seed.kind, note: seed.note, last_seen: new Date() }, $setOnInsert: { count: seed.count } },
      { upsert: true }
    );
  }
  console.log(`Seeded ${SEEDS.length} sample entries into known_flags.`);
} finally {
  await client.close();
}

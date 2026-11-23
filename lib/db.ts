// ============================================================
// Data layer — MongoDB Atlas (free M0) with a zero-config
// in-memory fallback so the app ALWAYS runs, even before Prottoy
// wires the cluster. Owner: Prottoy.
//
// Collections:
//   analyses     — cached analyses, key = doc hash (saves API quota)
//   known_flags  — wallet numbers / license numbers seen in HIGH-risk docs
//                  ("এই নম্বর আগে N বার ফ্ল্যাগ হয়েছে" = the moat)
// ============================================================

import { MongoClient, type Db } from "mongodb";
import type { KnownFlag } from "./types";

interface CacheDoc {
  _id: string;
  analysis: unknown;
  created_at: Date;
}

const memoryCache = new Map<string, { analysis: unknown; created_at: Date }>();

declare global {
  // eslint-disable-next-line no-var
  var __signwiseMongo: Promise<Db> | null;
}

function getDb(): Promise<Db> | null {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null; // in-memory mode
  if (!global.__signwiseMongo) {
    const client = new MongoClient(uri);
    global.__signwiseMongo = client.connect().then((c) => c.db("signwise"));
  }
  return global.__signwiseMongo;
}

export async function getCache(hash: string): Promise<{ analysis: unknown; created_at: Date } | null> {
  const dbPromise = getDb();
  if (dbPromise) {
    try {
      const db = await dbPromise;
      const doc = (await db.collection<CacheDoc>("analyses").findOne({ _id: hash })) as CacheDoc | null;
      if (doc) return { analysis: doc.analysis, created_at: doc.created_at };
    } catch {
      // fall through to memory
    }
  }
  return memoryCache.get(hash) ?? null;
}

export async function putCache(hash: string, analysis: unknown): Promise<void> {
  const now = new Date();
  memoryCache.set(hash, { analysis, created_at: now });
  const dbPromise = getDb();
  if (dbPromise) {
    try {
      const db = await dbPromise;
      await db.collection<CacheDoc>("analyses").updateOne(
        { _id: hash },
        { $set: { analysis, created_at: now } },
        { upsert: true }
      );
    } catch {
      // cache write is best-effort; analysis still returns
    }
  }
}

export async function lookupKnownFlags(identifiers: string[]): Promise<KnownFlag[]> {
  if (identifiers.length === 0) return [];
  const dbPromise = getDb();
  if (!dbPromise) return []; // no DB -> no history (demo seeds come from seed script with a real URI)
  try {
    const db = await dbPromise;
    const docs = await db
      .collection("known_flags")
      .find({ identifier: { $in: identifiers } })
      .toArray();
    return docs.map((d) => ({
      identifier: String(d.identifier),
      kind: (d.kind === "license" ? "license" : "wallet") as KnownFlag["kind"],
      count: Number(d.count) || 1,
      last_seen: d.last_seen ? String(d.last_seen) : undefined
    }));
  } catch {
    return [];
  }
}

/** Record identifiers from HIGH-risk documents so the next user sees "flagged before". */
export async function recordFlags(identifiers: { value: string; kind: "wallet" | "license" }[]): Promise<void> {
  const dbPromise = getDb();
  if (!dbPromise || identifiers.length === 0) return;
  try {
    const db = await dbPromise;
    const col = db.collection("known_flags");
    const now = new Date();
    await Promise.all(
      identifiers.map((i) =>
        col.updateOne(
          { identifier: i.value },
          { $set: { kind: i.kind, last_seen: now }, $inc: { count: 1 } },
          { upsert: true }
        )
      )
    );
  } catch {
    // best-effort
  }
}

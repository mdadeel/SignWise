// MongoDB caches analyses by hash (re-scans cost nothing) and keeps anonymous
// known-flag counts — "এই নম্বর আগে N বার ফ্ল্যাগ হয়েছে" is the moat. Without MONGODB_URI
// we use memory: the app must run before Atlas is wired. Cache writes are best-effort.
// Owner: Prottoy.

import { MongoClient, type Db } from "mongodb";
import type { KnownFlag } from "./types";

interface CacheDoc {
  _id: string;
  analysis: unknown;
  created_at: Date;
}

/** Most analyses kept in memory per instance; the oldest entry is dropped first. */
export const MAX_MEMORY_CACHE = 500;

const memoryCache = new Map<string, { analysis: unknown; created_at: Date }>();

function rememberInMemory(hash: string, entry: { analysis: unknown; created_at: Date }): void {
  // Re-inserting moves the key to the end of the Map's insertion order.
  memoryCache.delete(hash);
  memoryCache.set(hash, entry);
  while (memoryCache.size > MAX_MEMORY_CACHE) {
    const oldest = memoryCache.keys().next().value;
    if (oldest === undefined) break;
    memoryCache.delete(oldest);
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __signwiseMongo: Promise<Db> | null;
}

type Connect = (uri: string) => Promise<Db>;

// A dead cluster should fail fast instead of eating the route's 60 s budget.
const defaultConnect: Connect = async (uri) => {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 3000 });
  try {
    await client.connect();
  } catch (err) {
    await client.close().catch(() => {});
    throw err;
  }
  return client.db("signwise");
};

let connect: Connect = defaultConnect;

/** Test hook: swap the connector and clear any cached connection and memory cache. */
export function __resetDbForTests(fn?: Connect): void {
  connect = fn ?? defaultConnect;
  global.__signwiseMongo = null;
  memoryCache.clear();
}

/** Logs without the error message, which can name hosts from the connection string. */
function warn(context: string, err: unknown): void {
  console.warn(`[db] ${context}:`, err instanceof Error ? err.name : "unknown error");
}

function getDb(): Promise<Db> | null {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (!global.__signwiseMongo) {
    const attempt = connect(uri).catch((err: unknown) => {
      // Forget the failed attempt so the next request retries instead of
      // failing over to memory for the life of the instance.
      if (global.__signwiseMongo === attempt) global.__signwiseMongo = null;
      warn("connect failed, will retry on next request", err);
      throw err;
    });
    global.__signwiseMongo = attempt;
  }
  return global.__signwiseMongo;
}

/** Returns a cached analysis, or null; memory is the fallback when Atlas is unavailable. */
export async function getCache(hash: string): Promise<{ analysis: unknown; created_at: Date } | null> {
  const dbPromise = getDb();
  if (dbPromise) {
    try {
      const db = await dbPromise;
      const doc = (await db.collection<CacheDoc>("analyses").findOne({ _id: hash })) as CacheDoc | null;
      if (doc) return { analysis: doc.analysis, created_at: doc.created_at };
    } catch (err) {
      // Atlas is optional; memory may still have the answer.
      warn("cache read failed", err);
    }
  }
  return memoryCache.get(hash) ?? null;
}

/** Stores the analysis in memory and, best-effort, in Atlas. */
export async function putCache(hash: string, analysis: unknown): Promise<void> {
  const now = new Date();
  rememberInMemory(hash, { analysis, created_at: now });
  const dbPromise = getDb();
  if (dbPromise) {
    try {
      const db = await dbPromise;
      await db.collection<CacheDoc>("analyses").updateOne(
        { _id: hash },
        { $set: { analysis, created_at: now } },
        { upsert: true }
      );
    } catch (err) {
      // A failed cache write must not fail the analysis.
      warn("cache write failed", err);
    }
  }
}

/** Returns earlier flag counts for these identifiers, or [] when no history is available. */
export async function lookupKnownFlags(identifiers: string[]): Promise<KnownFlag[]> {
  if (identifiers.length === 0) return [];
  const dbPromise = getDb();
  // No database means no history; demo seeds need a real URI.
  if (!dbPromise) return [];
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
  } catch (err) {
    warn("known_flags lookup failed", err);
    return [];
  }
}

/** Increments anonymous counts for HIGH-risk identifiers; failures are ignored. */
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
  } catch (err) {
    // History is a nice-to-have; never block the response.
    warn("known_flags update failed", err);
  }
}

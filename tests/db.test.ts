// Mongo reconnect after a failed first connect (TYPE-1) and the memory cache cap
// (PERF-2). The connector is faked, so no database is contacted.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import type { Db } from "mongodb";
import { MAX_MEMORY_CACHE, __resetDbForTests, getCache, putCache } from "../lib/db";

const origWarn = console.warn;

beforeEach(() => {
  console.warn = () => {};
});

afterEach(() => {
  console.warn = origWarn;
  delete process.env.MONGODB_URI;
  __resetDbForTests();
});

function fakeDb(store: Map<string, unknown>): Db {
  return {
    collection: () => ({
      findOne: async ({ _id }: { _id: string }) =>
        store.has(_id) ? { _id, analysis: store.get(_id), created_at: new Date() } : null,
      updateOne: async () => ({})
    })
  } as unknown as Db;
}

test("a failed first connect is retried on the next request", async () => {
  process.env.MONGODB_URI = "mongodb://fake-host-for-tests/x";
  let calls = 0;
  const store = new Map<string, unknown>([["h1", { from: "atlas" }]]);
  __resetDbForTests(async () => {
    calls += 1;
    if (calls === 1) throw new Error("cluster unreachable");
    return fakeDb(store);
  });

  assert.equal(await getCache("h1"), null, "first request falls back to memory");
  const second = await getCache("h1");
  assert.deepEqual(second?.analysis, { from: "atlas" }, "second request reaches the database");
  assert.equal(calls, 2);

  await getCache("h1");
  assert.equal(calls, 2, "a good connection is reused");
});

test("memory cache keeps at most MAX_MEMORY_CACHE entries, dropping the oldest", async () => {
  __resetDbForTests();
  for (let i = 0; i <= MAX_MEMORY_CACHE; i++) await putCache(`k${i}`, i);
  assert.equal(await getCache("k0"), null);
  assert.equal((await getCache("k1"))?.analysis, 1);
  assert.equal((await getCache(`k${MAX_MEMORY_CACHE}`))?.analysis, MAX_MEMORY_CACHE);
});

test("re-caching a key refreshes its position", async () => {
  __resetDbForTests();
  for (let i = 0; i < MAX_MEMORY_CACHE; i++) await putCache(`k${i}`, i);
  await putCache("k0", "fresh");
  await putCache("new", "x");
  assert.equal((await getCache("k0"))?.analysis, "fresh");
  assert.equal(await getCache("k1"), null);
});

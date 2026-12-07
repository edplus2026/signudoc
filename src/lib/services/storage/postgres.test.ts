import assert from "node:assert/strict";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

import type { DbPool } from "../../db/connection.ts";
import { createPostgresStorageService } from "./postgres.ts";
import { StorageObjectNotFoundError } from "./types.ts";

function createTestPool(pglite: PGlite): DbPool {
  return {
    query: (text: string, params?: unknown[]) => pglite.query(text, params),
  } as unknown as DbPool;
}

const KEY = "users/u1/envelopes/e1/original.pdf";

test("postgres storage stores, reads, streams, heads, and deletes objects", async () => {
  const pglite = new PGlite();
  await pglite.waitReady;

  try {
    const storage = createPostgresStorageService({ db: createTestPool(pglite) });
    const bytes = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 55]);

    const ref = await storage.putObject({
      body: bytes,
      contentType: "application/pdf",
      key: KEY,
    });
    assert.equal(ref.bucketName, "postgres");
    assert.equal(ref.key, KEY);

    const whole = await storage.getObject(KEY);
    assert.deepEqual(whole.body, bytes);
    assert.equal(whole.contentType, "application/pdf");
    assert.equal(whole.contentLength, bytes.byteLength);

    const streamed = await storage.getObjectStream(KEY);
    const streamedBytes = new Uint8Array(
      await new Response(streamed.stream).arrayBuffer(),
    );
    assert.deepEqual(streamedBytes, bytes);
    assert.equal(streamed.contentType, "application/pdf");

    const head = await storage.headObject(KEY);
    assert.equal(head.exists, true);
    assert.equal(head.contentLength, bytes.byteLength);

    await storage.deleteObject(KEY);
    const missingHead = await storage.headObject(KEY);
    assert.equal(missingHead.exists, false);
    await assert.rejects(storage.getObject(KEY), StorageObjectNotFoundError);
  } finally {
    await pglite.close();
  }
});

test("postgres storage respects keepExisting on duplicate puts and rejects invalid keys", async () => {
  const pglite = new PGlite();
  await pglite.waitReady;

  try {
    const storage = createPostgresStorageService({ db: createTestPool(pglite) });
    const first = new Uint8Array([1, 2, 3]);
    const second = new Uint8Array([4, 5, 6, 7]);

    await storage.putObject({
      body: first,
      contentType: "application/pdf",
      keepExisting: true,
      key: KEY,
    });
    await storage.putObject({
      body: second,
      contentType: "application/pdf",
      keepExisting: true,
      key: KEY,
    });

    const kept = await storage.getObject(KEY);
    assert.deepEqual(kept.body, first);

    await storage.putObject({
      body: second,
      contentType: "application/pdf",
      key: KEY,
    });
    const replaced = await storage.getObject(KEY);
    assert.deepEqual(replaced.body, second);

    await assert.rejects(storage.getObject("users/../secret.pdf"));
    await assert.rejects(storage.deleteObject(""));
  } finally {
    await pglite.close();
  }
});

import { getDb, type DbPool } from "../../db/connection.ts";
import {
  normalizeStorageKey,
  StorageObjectNotFoundError,
  type StorageObjectHead,
  type StorageObjectRef,
  type StorageService,
} from "./types.ts";

const POSTGRES_BUCKET_NAME = "postgres";

const ensuredPools = new WeakSet<DbPool>();

async function ensureStorageTable(db: DbPool): Promise<void> {
  if (ensuredPools.has(db)) {
    return;
  }

  await db.query(`
    CREATE TABLE IF NOT EXISTS public.storage_objects (
      key text PRIMARY KEY,
      body bytea NOT NULL,
      content_type text NOT NULL DEFAULT 'application/octet-stream',
      content_length integer NOT NULL,
      etag text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  ensuredPools.add(db);
}

export type CreatePostgresStorageServiceOptions = {
  db?: DbPool;
};

export function createPostgresStorageService({
  db,
}: CreatePostgresStorageServiceOptions = {}): StorageService {
  function getPool(): DbPool {
    return db ?? getDb();
  }

  return {
    async deleteObject(key: string): Promise<void> {
      const normalizedKey = normalizeStorageKey(key);
      const pool = getPool();
      await ensureStorageTable(pool);
      await pool.query("DELETE FROM public.storage_objects WHERE key = $1", [
        normalizedKey,
      ]);
    },

    async getObject(key: string) {
      const normalizedKey = normalizeStorageKey(key);
      const pool = getPool();
      await ensureStorageTable(pool);

      const result = await pool.query<{
        body: Buffer;
        content_length: number;
        content_type: string;
        etag: string | null;
      }>(
        "SELECT body, content_type, content_length, etag FROM public.storage_objects WHERE key = $1",
        [normalizedKey],
      );

      if (result.rows.length === 0) {
        throw new StorageObjectNotFoundError(normalizedKey);
      }

      const row = result.rows[0];
      const body = new Uint8Array(row.body);

      return {
        body,
        bucketName: POSTGRES_BUCKET_NAME,
        contentLength: row.content_length ?? body.byteLength,
        contentType: row.content_type,
        etag: row.etag ?? undefined,
        key: normalizedKey,
      };
    },

    async getObjectStream(key: string) {
      const object = await this.getObject(key);
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(object.body);
          controller.close();
        },
      });

      return {
        bucketName: POSTGRES_BUCKET_NAME,
        contentLength: object.contentLength,
        contentType: object.contentType,
        key: object.key,
        stream,
      };
    },

    async headObject(key: string): Promise<StorageObjectHead> {
      const normalizedKey = normalizeStorageKey(key);
      const pool = getPool();
      await ensureStorageTable(pool);

      const result = await pool.query<{
        content_length: number;
        content_type: string;
        etag: string | null;
      }>(
        "SELECT content_length, content_type, etag FROM public.storage_objects WHERE key = $1",
        [normalizedKey],
      );

      if (result.rows.length === 0) {
        return {
          bucketName: POSTGRES_BUCKET_NAME,
          exists: false,
          key: normalizedKey,
        };
      }

      const row = result.rows[0];

      return {
        bucketName: POSTGRES_BUCKET_NAME,
        contentLength: row.content_length,
        contentType: row.content_type,
        etag: row.etag ?? undefined,
        exists: true,
        key: normalizedKey,
      };
    },

    async putObject(input): Promise<StorageObjectRef> {
      const normalizedKey = normalizeStorageKey(input.key);
      const pool = getPool();
      await ensureStorageTable(pool);

      const bodyBuffer = Buffer.from(
        input.body.buffer,
        input.body.byteOffset,
        input.body.byteLength,
      );
      const contentLength = input.body.byteLength;
      const etag = `"${contentLength}-${Date.now()}"`;

      if (input.keepExisting) {
        await pool.query(
          `INSERT INTO public.storage_objects (key, body, content_type, content_length, etag)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (key) DO NOTHING`,
          [normalizedKey, bodyBuffer, input.contentType, contentLength, etag],
        );
      } else {
        await pool.query(
          `INSERT INTO public.storage_objects (key, body, content_type, content_length, etag, updated_at)
           VALUES ($1, $2, $3, $4, $5, now())
           ON CONFLICT (key) DO UPDATE
           SET body = EXCLUDED.body,
               content_type = EXCLUDED.content_type,
               content_length = EXCLUDED.content_length,
               etag = EXCLUDED.etag,
               updated_at = now()`,
          [normalizedKey, bodyBuffer, input.contentType, contentLength, etag],
        );
      }

      return {
        bucketName: POSTGRES_BUCKET_NAME,
        key: normalizedKey,
      };
    },
  };
}

#!/usr/bin/env node
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { createServer } from "pglite-server";
import { runMigrations } from "../db/migrate.mjs";

const dataDir = path.resolve("./.data/postgres");
fs.mkdirSync(dataDir, { recursive: true });

console.log("⚡ Starting local embedded PostgreSQL on 127.0.0.1:5432...");
const db = new PGlite(dataDir);
await db.waitReady;

const server = createServer(db);

await new Promise((resolve, reject) => {
  server.listen(5432, "127.0.0.1", (err) => {
    if (err) reject(err);
    else resolve();
  });
});

console.log("✅ PostgreSQL is running at postgres://signudoc:signudoc@127.0.0.1:5432/signudoc");
console.log("🔄 Checking migrations...");
try {
  await runMigrations({
    connectionString: "postgres://signudoc:signudoc@127.0.0.1:5432/signudoc?sslmode=disable",
    log: console.log,
  });
  console.log("✅ Database schema is up to date and ready for connections!");
} catch (err) {
  console.error("Migration error:", err);
}

process.on("SIGINT", async () => {
  console.log("\nStopping local PostgreSQL...");
  server.close();
  await db.close();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  server.close();
  await db.close();
  process.exit(0);
});

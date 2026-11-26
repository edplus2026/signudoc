#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { createServer } from "pglite-server";
import { runMigrations } from "../db/migrate.mjs";

function checkPort(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);
    socket.on("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.on("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.on("error", () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function main() {
  const isPortInUse = await checkPort(5432);
  let dbServer = null;
  let pgliteDb = null;

  if (isPortInUse) {
    console.log("ℹ️  Existing PostgreSQL detected on 127.0.0.1:5432");
  } else {
    console.log("⚡ Starting built-in local PostgreSQL database...");
    const dataDir = path.resolve("./.data/postgres");
    fs.mkdirSync(dataDir, { recursive: true });

    pgliteDb = new PGlite(dataDir);
    await pgliteDb.waitReady;

    dbServer = createServer(pgliteDb);
    await new Promise((resolve, reject) => {
      dbServer.listen(5432, "127.0.0.1", (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    console.log("✅ Built-in PostgreSQL running at 127.0.0.1:5432 (persisted to .data/postgres)");
  }

  console.log("🔄 Verifying database migrations...");
  try {
    await runMigrations({
      connectionString: "postgres://signudoc:signudoc@127.0.0.1:5432/signudoc?sslmode=disable",
      log: (msg) => {
        if (!msg.includes("already applied")) console.log(`   ${msg}`);
      },
    });
    console.log("✅ Database schema ready!");
  } catch (err) {
    console.error("⚠️ Migration notice:", err.message);
  }

  console.log("\n🚀 Launching Next.js development server...\n");

  const isWindows = process.platform === "win32";
  const nextCmd = isWindows ? "npx.cmd" : "npx";
  const next = spawn(nextCmd, ["next", "dev", "--port", "3000"], {
    stdio: "inherit",
    shell: true,
  });

  const cleanup = async () => {
    if (dbServer) {
      dbServer.close();
    }
    if (pgliteDb) {
      await pgliteDb.close().catch(() => {});
    }
  };

  next.on("close", async (code) => {
    await cleanup();
    process.exit(code ?? 0);
  });

  process.on("SIGINT", async () => {
    await cleanup();
    next.kill();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    await cleanup();
    next.kill();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error("Failed to start development environment:", err);
  process.exit(1);
});

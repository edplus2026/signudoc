import fs from "node:fs";
import path from "node:path";
import pg from "pg";

async function reset() {
  console.log("🧹 Resetting SignuDoc to a brand new fresh installation...");

  const client = new pg.Client({
    connectionString:
      process.env.DATABASE_URL ||
      "postgres://signudoc:signudoc@127.0.0.1:5432/signudoc?sslmode=disable",
  });

  await client.connect();

  const tablesToClear = [
    '"user"',
    "account",
    "session",
    "verification",
    "app_settings",
    "system_audit_events",
    "rate_limits",
    "envelopes",
    "envelope_pages",
    "signers",
    "fields",
    "audit_events",
    "templates",
    "recipient_download_tokens",
    "account_closure_requests",
    "seal_keys",
    "provider_signing_sessions",
    '"twoFactor"',
    "pending_file_deletions",
    "scheduled_envelope_deletions",
  ];

  for (const table of tablesToClear) {
    try {
      await client.query(`TRUNCATE TABLE ${table} CASCADE`);
      console.log(`  ✓ Cleared ${table}`);
    } catch (err) {
      // Table may not have records or may not exist in some migrations
    }
  }

  await client.end();

  // Clear outbox and storage
  const outboxDir = path.resolve("./.data/outbox");
  const storageDir = path.resolve("./.data/storage");

  if (fs.existsSync(outboxDir)) {
    fs.rmSync(outboxDir, { recursive: true, force: true });
    fs.mkdirSync(outboxDir, { recursive: true });
    console.log("  ✓ Cleared .data/outbox");
  }

  if (fs.existsSync(storageDir)) {
    fs.rmSync(storageDir, { recursive: true, force: true });
    fs.mkdirSync(storageDir, { recursive: true });
    console.log("  ✓ Cleared .data/storage");
  }

  console.log("\n✨ Database reset complete! SignuDoc is now completely fresh.");
}

reset().catch((err) => {
  console.error("Reset error:", err);
  process.exit(1);
});

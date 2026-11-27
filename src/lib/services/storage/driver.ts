import { type EnvSource } from "../../utils/env.ts";

// Which storage the app uses. Kept free of the drivers themselves so the
// request proxy can ask without loading them.

export type StorageDriver = "blob" | "local" | "postgres";

/** True when a Vercel Blob store is connected to the project. */
export function hasBlobCredentials(env: EnvSource = process.env): boolean {
  return Boolean(
    env.BLOB_READ_WRITE_TOKEN?.trim() || env.BLOB_STORE_ID?.trim(),
  );
}

/**
 * - "blob": Vercel Blob. Chosen automatically once a Blob store is connected
 *   to the project.
 * - "postgres": Stored in the connected Neon Postgres database. Chosen automatically
 *   on Vercel when Blob is not connected, or when STORAGE_DRIVER=postgres.
 * - "local": files on this machine's disk. The default everywhere else.
 *
 * STORAGE_DRIVER overrides the choice.
 */
export function resolveStorageDriver(
  env: EnvSource = process.env,
): StorageDriver {
  const configuredDriver = env.STORAGE_DRIVER?.trim().toLowerCase();

  if (
    configuredDriver === "blob" ||
    configuredDriver === "local" ||
    configuredDriver === "postgres"
  ) {
    return configuredDriver;
  }

  if (configuredDriver) {
    throw new Error(
      `Unknown STORAGE_DRIVER "${configuredDriver}". Use "blob", "postgres", or "local", or leave it unset.`,
    );
  }

  if (hasBlobCredentials(env)) {
    return "blob";
  }

  // On Vercel, when Blob credentials are not present, use Postgres storage
  // so documents save directly in the connected Neon database without requiring Blob.
  if (env.VERCEL === "1") {
    return "postgres";
  }

  return "local";
}

/**
 * True when the browser can send a PDF straight to storage instead of
 * through the app. Only available when Vercel Blob has credentials configured.
 */
export function supportsDirectUploads(env: EnvSource = process.env): boolean {
  return resolveStorageDriver(env) === "blob" && hasBlobCredentials(env);
}

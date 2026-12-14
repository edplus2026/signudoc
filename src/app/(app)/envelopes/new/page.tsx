import { UploadShell } from "@/components/envelopes/upload-shell";
import { getAuthSession } from "@/lib/auth/server";
import { supportsDirectUploads } from "@/lib/services/storage";
import { buildPendingUploadPrefix } from "@/lib/services/storage-keys";

export default async function NewEnvelopePage() {
  // On Vercel Blob the browser sends the PDF straight to storage, into this
  // user's pending folder. With local storage it goes through the app.
  const session = supportsDirectUploads() ? await getAuthSession() : null;
  // Vercel Functions enforce a 4.5 MB request-body ceiling when uploading
  // directly through the app rather than via Vercel Blob.
  const maxFileSizeBytes =
    !session && process.env.VERCEL === "1"
      ? Math.floor(4.5 * 1024 * 1024)
      : undefined;

  return (
    <UploadShell
      directUploadPrefix={
        session ? buildPendingUploadPrefix(session.user.id) : null
      }
      maxFileSizeBytes={maxFileSizeBytes}
    />
  );
}

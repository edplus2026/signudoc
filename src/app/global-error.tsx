"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalError] Unhandled error in root layout:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#f7f7f9] p-4 font-sans text-[#1c1d2b]">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg border border-gray-100 space-y-5">
          <div className="inline-flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <svg
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9.303 3.376c.866 1.5-.217 3.374-1.948 3.374H4.645c-1.73 0-2.813-1.874-1.948-3.374L10.051 3.378c.866-1.5 3.032-1.5 3.898 0l7.354 12.748zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-bold">SignuDoc encountered an error</h2>
          <p className="text-sm text-gray-600">
            A temporary server error occurred. Please reload the page to try again.
          </p>
          {error.digest ? (
            <p className="text-xs font-mono text-gray-400">Digest: {error.digest}</p>
          ) : null}
          <div className="pt-2">
            <button
              className="inline-flex items-center justify-center rounded-xl bg-[#2b3990] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#202b6d] transition"
              onClick={reset}
              type="button"
            >
              Reload Page
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}

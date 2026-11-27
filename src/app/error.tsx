"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Brand } from "@/components/layout/brand";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[RootError] Unhandled error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-(--page) text-(--fg)">
      <header className="border-b border-[rgba(28,29,43,0.06)] bg-white/80 backdrop-blur-md">
        <div className="page-width flex items-center justify-between py-4">
          <Brand href="/" />
        </div>
      </header>

      <main className="page-width flex flex-1 items-center justify-center py-12">
        <div className="panel max-w-md w-full p-8 text-center space-y-6">
          <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
            <svg
              className="size-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold tracking-tight text-(--fg)">
              Something went wrong
            </h1>
            <p className="text-sm text-(--secondary) leading-relaxed">
              We encountered an issue loading this page. This often happens if the database is still connecting or warming up.
            </p>
            {error.digest ? (
              <p className="text-xs font-mono text-(--tertiary)">
                Code: {error.digest}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              className={cn(buttonVariants({ size: "default" }), "w-full sm:w-auto font-semibold")}
              onClick={reset}
              type="button"
            >
              Try again
            </button>
            <Link
              className={cn(
                buttonVariants({ size: "default", variant: "outline" }),
                "w-full sm:w-auto font-medium",
              )}
              href="/setup"
            >
              Site Setup
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

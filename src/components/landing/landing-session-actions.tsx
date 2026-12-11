"use client";

import Link from "next/link";

import { useBranding } from "@/components/layout/branding-provider";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/cn";

type LandingSessionActionProps = {
  className?: string;
  /** "inverse" is for a button that sits on the accent closing panel. */
  tone?: "default" | "inverse";
};

export function LandingHeaderActions() {
  const { signupAvailable } = useBranding();

  return (
    <nav
      aria-label="Private portal navigation"
      className="flex shrink-0 items-center gap-1.5 sm:gap-3"
    >
      <Link
        className={cn(
          buttonVariants({
            size: "sm",
            variant: signupAvailable ? "ghost" : "default",
          }),
          signupAvailable ? "px-2.5 font-bold sm:px-3" : "px-3 font-bold shadow-xs sm:px-4",
        )}
        href="/login"
        prefetch
      >
        Log In
      </Link>
      {signupAvailable ? (
        <Link
          className={cn(
            buttonVariants({ size: "sm" }),
            "px-3 font-bold shadow-xs sm:px-4",
          )}
          href="/signup"
          prefetch
        >
          Create Account
        </Link>
      ) : null}
    </nav>
  );
}

export function LandingSessionPrimaryAction({
  className,
  tone = "default",
}: LandingSessionActionProps) {
  const { data: session } = authClient.useSession();
  const { signupAvailable } = useBranding();
  const authenticated = !!session;
  const href = authenticated ? "/dashboard" : signupAvailable ? "/signup" : "/login";
  const label = authenticated
    ? "Go to dashboard"
    : signupAvailable
      ? "Create Account"
      : "Log In";

  return (
    <Link
      className={cn(
        tone === "inverse"
          ? cn(
              buttonVariants({ size: "lg", variant: "outline" }),
              "border-transparent bg-white text-(--accent-ink) hover:border-transparent hover:bg-(--accent-soft) font-bold",
            )
          : buttonVariants({ size: "lg" }),
        "font-bold shadow-xs",
        className,
      )}
      href={href}
      prefetch
    >
      {label}
    </Link>
  );
}

export function LandingSessionLoginAction({
  className,
  tone = "default",
}: LandingSessionActionProps) {
  const { data: session } = authClient.useSession();
  const { signupAvailable } = useBranding();

  if (session || !signupAvailable) {
    return null;
  }

  return (
    <Link
      className={cn(
        buttonVariants({ size: "lg", variant: "outline" }),
        tone === "inverse" &&
          "border-white/45 bg-transparent text-white hover:border-white hover:bg-white/10",
        "font-semibold",
        className,
      )}
      href="/login"
      prefetch
    >
      Log In
    </Link>
  );
}

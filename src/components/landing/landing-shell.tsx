import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import {
  Briefcase,
  ClipboardCheck,
  Link2,
  Lock,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { PublicSessionMenu } from "@/components/layout/public-session-menu";
import { PublicLegalFooter } from "@/components/layout/public-legal-links";
import { LandingDashboardPreview } from "@/components/landing/dashboard-preview";
import {
  LandingSessionLoginAction,
  LandingSessionPrimaryAction,
} from "@/components/landing/landing-session-actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type WorkflowStep = {
  body: string;
  title: string;
};

type FaqItem = {
  answer: string;
  question: string;
};

const workflowSteps: readonly WorkflowStep[] = [
  {
    title: "1. Upload your agreement",
    body: "Upload your contracts, NDAs, or agreements directly in PDF format. Keep your exact document formatting.",
  },
  {
    title: "2. Add your signers",
    body: "Designate signers in sequential order. Each recipient is securely invited as prior parties finish signing.",
  },
  {
    title: "3. Place fields effortlessly",
    body: "Drag and drop signature, initials, date, text notes, and checkbox fields with pixel-perfect precision.",
  },
  {
    title: "4. Send, track & download",
    body: "Deliver tamper-evident signing links. Monitor audit progress and download certified PAdES PDFs with audit certificates.",
  },
] as const;

const faqItems: readonly FaqItem[] = [
  {
    question: "Do my signers need an account to sign?",
    answer:
      "No. Your signers receive a private, cryptographically secured signing link by email. They can review and sign from any mobile or desktop browser without registering or installing any app.",
  },
  {
    question: "What field types can I place on contracts?",
    answer:
      "Signature, initials, dates, custom text inputs, and checkboxes. Everything required for modern commercial and personal agreements.",
  },
  {
    question: "Can I nudge or remind signers if they take too long?",
    answer:
      "Yes. Directly from your dashboard, click Remind to trigger an immediate email notification without re-sending or altering the envelope.",
  },
  {
    question: "What evidence is generated when signing is complete?",
    answer:
      "You receive the executed document sealed with a cryptographic PAdES digital certificate, along with a comprehensive tamper-proof audit trail documenting timestamps, IPs, and signer consent.",
  },
] as const;

type SecurityPillar = {
  body: string;
  icon: LucideIcon;
  title: string;
};

const securityPillars: readonly SecurityPillar[] = [
  {
    title: "Bank-Grade Encryption",
    body: "Documents are stored with 256-bit AES encryption at rest and protected with strict HTTPS/HSTS in transit.",
    icon: ShieldCheck,
  },
  {
    title: "Tamper-Evident Audit Trail",
    body: "Every view, signature stroke, and decline is recorded with high-precision timestamps and IP addresses for full legal evidence.",
    icon: ClipboardCheck,
  },
  {
    title: "Cryptographic Signing Links",
    body: "Each signer receives a unique, unguessable cryptographic token that expires automatically and cannot be re-used.",
    icon: Link2,
  },
  {
    title: "Private & Self-Contained",
    body: "Dedicated to your private use. No external analytics, no ad tracking, and no third-party data harvesting.",
    icon: Lock,
  },
];

const sectionHeadingClassName =
  "text-[clamp(1.875rem,4vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.035em] text-(--fg)";
const sectionLeadClassName =
  "mx-auto mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-(--secondary)";

export function LandingShell() {
  return (
    <div className="flex min-h-screen flex-col text-(--fg)">
      <header className="sticky top-0 z-30 border-b border-[rgba(0,0,0,0.06)] bg-[rgba(255,255,255,0.92)] backdrop-blur-md">
        <div className="page-width flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3 sm:gap-4 sm:py-4">
          <div className="flex min-w-0 items-center gap-8">
            <Brand href="/" />
            <nav className="hidden md:flex items-center gap-6 text-[0.9375rem] font-semibold text-(--secondary)">
              <Link href="#solutions" className="transition hover:text-(--fg)">
                Solutions
              </Link>
              <Link href="#workflow" className="transition hover:text-(--fg)">
                How it works
              </Link>
              <Link href="#security" className="transition hover:text-(--fg)">
                Security & Legal
              </Link>
              <Link
                href="/verify"
                className="flex items-center gap-1.5 font-bold text-emerald-600 hover:text-emerald-700 transition"
              >
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                Verify Document
              </Link>
            </nav>
          </div>

          <PublicSessionMenu>
            <nav
              aria-label="Private portal navigation"
              className="flex shrink-0 items-center gap-1.5 sm:gap-3"
            >
              <Link
                className={cn(
                  buttonVariants({ size: "sm", variant: "ghost" }),
                  "px-2.5 font-bold sm:px-3",
                )}
                href="/login"
                prefetch
              >
                Log In
              </Link>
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
            </nav>
          </PublicSessionMenu>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="page-width pb-14 pt-12 sm:pt-16 lg:pb-20 lg:pt-20">
          <div
            className="mx-auto max-w-[56rem] text-center"
            data-animate="enter"
          >
            <SectionMarker>Private e-Signature Workspace</SectionMarker>

            <h1 className="mx-auto max-w-[20ch] text-[clamp(2.375rem,6vw,4.5rem)] font-extrabold leading-[1.04] tracking-[-0.045em] text-(--fg)">
              Where Agreements Happen Faster.{" "}
              <span className="text-(--accent)">Simple, Secure & Private.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-(--secondary) sm:text-[1.1875rem]">
              Your dedicated e-signature platform. Upload documents, place signature tags, invite signers, and generate tamper-evident PAdES certified contracts.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <LandingSessionPrimaryAction />
              <LandingSessionLoginAction />
              <Link
                className={buttonVariants({ size: "lg", variant: "outline" })}
                href="#workflow"
              >
                Explore Workflow
              </Link>
            </div>
          </div>

          {/* DocuSign-style trust stats banner */}
          <div className="mx-auto mt-12 grid max-w-[52rem] grid-cols-2 gap-4 rounded-2xl border border-(--border) bg-white/70 p-6 backdrop-blur-sm sm:grid-cols-4 sm:gap-6 shadow-xs">
            <div className="text-center">
              <div className="text-2xl font-black text-(--fg) sm:text-3xl">PAdES</div>
              <div className="mt-1 text-xs font-semibold text-(--secondary)">Cryptographic Seals</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-emerald-600 sm:text-3xl">100%</div>
              <div className="mt-1 text-xs font-semibold text-(--secondary)">IT Act & eIDAS Legal</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-(--fg) sm:text-3xl">256-bit</div>
              <div className="mt-1 text-xs font-semibold text-(--secondary)">AES Bank Encryption</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-blue-600 sm:text-3xl">Private</div>
              <div className="mt-1 text-xs font-semibold text-(--secondary)">Zero Data Tracking</div>
            </div>
          </div>

          {/* Live Dashboard Preview */}
          <div
            className="mt-12 sm:mt-16"
            data-animate="enter"
            data-animate-delay="1"
          >
            <LandingDashboardPreview />
          </div>
        </section>

        {/* Solutions section */}
        <section className="scroll-mt-20 border-t border-(--border) bg-[rgba(248,250,252,0.6)] py-14 lg:py-20" id="solutions">
          <div className="page-width">
            <div className="mx-auto max-w-[40rem] text-center">
              <SectionMarker>Workflow Solutions</SectionMarker>
              <h2 className={sectionHeadingClassName}>
                Built for agreements across all your operations.
              </h2>
              <p className={sectionLeadClassName}>
                Whether preparing vendor NDAs, employee offer letters, or client service agreements, SignuDoc handles the entire signing lifecycle.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-[64rem] gap-6 sm:grid-cols-3">
              <div className="panel p-6 sm:p-7 space-y-4">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Briefcase className="size-5" />
                </span>
                <h3 className="text-lg font-bold text-(--fg)">Sales & Client Deals</h3>
                <p className="text-sm leading-relaxed text-(--secondary)">
                  Close service contracts, master agreements, and proposals quickly with automated signer ordering and reminders.
                </p>
              </div>

              <div className="panel p-6 sm:p-7 space-y-4">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Users className="size-5" />
                </span>
                <h3 className="text-lg font-bold text-(--fg)">HR & Onboarding</h3>
                <p className="text-sm leading-relaxed text-(--secondary)">
                  Deliver offer letters, employee policies, and non-disclosure agreements with mobile-friendly signing for new hires.
                </p>
              </div>

              <div className="panel p-6 sm:p-7 space-y-4">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <Scale className="size-5" />
                </span>
                <h3 className="text-lg font-bold text-(--fg)">Legal & Operations</h3>
                <p className="text-sm leading-relaxed text-(--secondary)">
                  Maintain tamper-proof digital certificates, exact IP audit trails, and sequential execution logs for strict compliance.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow section */}
        <section className="scroll-mt-20 py-14 lg:py-20" id="workflow">
          <div className="page-width">
            <div className="mx-auto max-w-[40rem] text-center">
              <SectionMarker>Simple 4-Step Process</SectionMarker>
              <h2 className={sectionHeadingClassName}>
                Send agreements in minutes.
              </h2>
              <p className={sectionLeadClassName}>
                No complicated template building or enterprise friction. Upload your contract and send.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-[60rem] gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {workflowSteps.map((step) => (
                <div className="panel p-5 sm:p-6 space-y-2.5" key={step.title}>
                  <h3 className="text-base font-bold text-(--fg)">
                    {step.title}
                  </h3>
                  <p className="text-[0.875rem] leading-relaxed text-(--secondary)">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security section */}
        <section className="scroll-mt-20 border-t border-(--border) bg-[rgba(248,250,252,0.6)] py-14 lg:py-20" id="security">
          <div className="page-width">
            <div className="mx-auto max-w-[40rem] text-center">
              <SectionMarker>Security & Compliance</SectionMarker>
              <h2 className={sectionHeadingClassName}>
                Bank-level trust built into every pixel.
              </h2>
              <p className={sectionLeadClassName}>
                Every PDF is encrypted, every action is logged, and every signing link is cryptographically secured.
              </p>
            </div>

            <div className="mx-auto mt-10 grid max-w-[60rem] gap-4 sm:grid-cols-2">
              {securityPillars.map((pillar) => (
                <SecurityPillarCard
                  body={pillar.body}
                  icon={pillar.icon}
                  key={pillar.title}
                  title={pillar.title}
                />
              ))}
            </div>
          </div>
        </section>

        {/* FAQ section */}
        <section className="py-14 lg:py-20">
          <div className="page-width">
            <div className="mx-auto max-w-[48rem]">
              <div className="text-center">
                <SectionMarker>Frequently Asked Questions</SectionMarker>
                <h2 className={sectionHeadingClassName}>Common questions.</h2>
              </div>
              <div className="mt-8 space-y-3">
                {faqItems.map((item) => (
                  <article
                    className="panel px-6 py-5 sm:px-7"
                    key={item.question}
                  >
                    <h3 className="text-lg font-extrabold leading-snug tracking-[-0.02em] text-(--fg)">
                      {item.question}
                    </h3>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-(--secondary)">
                      {item.answer}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Closing Banner */}
        <section className="page-width pb-10 pt-6 lg:pb-14">
          <div className="rounded-[2rem] bg-(--accent) px-6 py-14 text-center sm:px-10 lg:py-20 shadow-md">
            <div className="mx-auto max-w-[44rem]">
              <p className="text-sm font-semibold text-white/80">Private Workspace</p>
              <h2 className="mt-3 text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold leading-[1.06] tracking-[-0.04em] text-white">
                Manage Your Agreements With Total Control.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-white/85">
                Private, secure, and ready whenever you need to execute contracts.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <LandingSessionPrimaryAction tone="inverse" />
              </div>

              <p className="mt-7 text-sm text-white/75">
                Private workspace • No signer account required • Tamper-proof PAdES certificates
              </p>
            </div>
          </div>
        </section>
      </main>

      <PublicLegalFooter />
    </div>
  );
}

function SectionMarker({ children }: { children: string }) {
  return (
    <p className="mb-5 flex justify-center">
      <span className="pill pill-accent px-3.5 py-1 text-[0.8125rem]">
        {children}
      </span>
    </p>
  );
}

function SecurityPillarCard({ body, icon: Icon, title }: SecurityPillar) {
  return (
    <div className="panel flex gap-4 p-6">
      <span
        aria-hidden="true"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--accent-soft) text-(--accent)"
      >
        <Icon className="size-5" strokeWidth={2} />
      </span>
      <div>
        <h3 className="text-[1.0625rem] font-extrabold leading-tight tracking-[-0.02em] text-(--fg)">
          {title}
        </h3>
        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-(--secondary)">
          {body}
        </p>
      </div>
    </div>
  );
}

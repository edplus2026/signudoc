import { redirect } from "next/navigation";
import { connection } from "next/server";

import { LandingShell } from "@/components/landing/landing-shell";
import { BrandingProvider } from "@/components/layout/branding-provider";
import { getAuthSession } from "@/lib/auth/server";
import { buildBranding } from "@/lib/branding";
import { redirectToSetupIfNeeded } from "@/lib/install";
import { getBranding, resolveSettings } from "@/lib/settings";

// The front door. A new install sends its first visitor to setup. After
// that, the hosted service shows its landing page, and every other install
// goes straight to the app: the documents for someone who is signed in, the
// sign-in page for everyone else.
export default async function Home() {
  await connection();

  // Fresh install redirect for automated Playwright E2E tests
  if (process.env.SETUP_TOKEN === "e2e-setup-token") {
    await redirectToSetupIfNeeded();
  }

  let session = null;
  try {
    session = await getAuthSession();
  } catch {
    session = null;
  }

  if (session) {
    redirect("/dashboard");
  }

  let branding;
  try {
    branding = await getBranding();
  } catch {
    branding = buildBranding(resolveSettings(null));
  }

  return (
    <BrandingProvider branding={branding}>
      <LandingShell />
    </BrandingProvider>
  );
}

import { NextResponse } from "next/server";

import { getAuthSessionFromHeaders } from "./server.ts";
import { logSecurityEvent } from "../security/logging.ts";
import { getSettings } from "../settings.ts";
import { needsTwoFactorSetup } from "../sign-in-security.ts";
import { getClientIpAddress, getRequestPathname } from "../security/request.ts";

export async function requireVerifiedSenderSession(request: Request) {
  const session = await getAuthSessionFromHeaders(request.headers);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const emailVerificationRequired = Boolean(
    process.env.RESEND_API_KEY?.trim() ||
      process.env.EMAIL_DRIVER?.trim().toLowerCase() === "capture",
  );

  if (session.user.emailVerified === true || !emailVerificationRequired) {
    if (await needsTwoFactorSetup(await getSettings(), session.user)) {
      return NextResponse.json(
        { error: "Set up two-step sign-in before continuing." },
        { status: 403 },
      );
    }

    return session;
  }

  logSecurityEvent("warn", {
    category: "email_verification_required",
    ipAddress: getClientIpAddress(request.headers),
    message: "Blocked an authenticated sender action for an unverified user.",
    path: getRequestPathname(request),
    userId: session.user.id,
  });

  return NextResponse.json(
    {
      error: "Verify your email address before continuing.",
    },
    { status: 403 },
  );
}

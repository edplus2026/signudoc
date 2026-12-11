import { APIError } from "better-auth";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminSession } from "@/lib/auth/admin";
import { createAppAuth } from "@/lib/auth/server";
import { runAsSetup } from "@/lib/auth/setup-context";
import { getDb } from "@/lib/db/connection";
import { listPeople, parsePersonRole } from "@/lib/people";
import { emailSchema, nameSchema } from "@/lib/schemas/common";
import { logRouteError, logSecurityEvent } from "@/lib/security/logging";
import {
  applyRateLimit,
  buildRateLimitKey,
} from "@/lib/security/route-controls";
import { getClientIpAddress, getRequestPathname } from "@/lib/security/request";
import { recordSystemAuditEvent } from "@/lib/services/system-audit";

// The accounts on this install, for the People list in Settings.
// Administrators only. `search` narrows the list to the accounts whose name
// or email address contains it.

const noStore = { "cache-control": "private, no-store" };

const createPersonSchema = z.object({
  email: emailSchema,
  name: nameSchema,
  password: z
    .string()
    .min(15, "Password must be at least 15 characters long.")
    .max(128, "Password must be 128 characters or fewer."),
  role: z.enum(["admin", "user"]).optional(),
  search: z.string().optional(),
});

export async function GET(request: Request) {
  const sessionResult = await requireAdminSession(request);

  if (sessionResult instanceof Response) {
    return sessionResult;
  }

  try {
    const search = new URL(request.url).searchParams.get("search") ?? "";

    return NextResponse.json(
      { ...(await listPeople({ search })), you: sessionResult.user.id },
      { headers: { "cache-control": "private, no-store" } },
    );
  } catch (error) {
    logRouteError(error, {
      category: "people_list_failure",
      ipAddress: getClientIpAddress(request.headers),
      message: "Unexpected failure while listing accounts.",
      path: getRequestPathname(request),
      userId: sessionResult.user.id,
    });

    return NextResponse.json(
      { error: "The list of people could not be loaded." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const sessionResult = await requireAdminSession(request);

  if (sessionResult instanceof Response) {
    return sessionResult;
  }

  const session = sessionResult;
  const ipAddress = getClientIpAddress(request.headers);
  const rateLimitResponse = await applyRateLimit({
    category: "people_create",
    key: buildRateLimitKey(["people-create", session.user.id]),
    limit: 30,
    request,
    userId: session.user.id,
    windowMs: 10 * 60 * 1000,
  });

  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const parsed = createPersonSchema.safeParse(body ?? {});

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Check the employee details.",
      },
      { headers: noStore, status: 400 },
    );
  }

  const role = parsePersonRole(parsed.data.role ?? "user") ?? "user";
  const search = parsed.data.search ?? "";

  try {
    const auth = createAppAuth({ includeNextCookies: false });
    const created = await runAsSetup(() =>
      auth.api.signUpEmail({
        body: {
          email: parsed.data.email,
          name: parsed.data.name,
          password: parsed.data.password,
        },
      }),
    );

    const db = getDb();

    if (created.token) {
      await db.query(`DELETE FROM public.session WHERE token = $1`, [
        created.token,
      ]);
    }

    if (role === "admin") {
      await db.query(
        `UPDATE public."user" SET role = 'admin', "updatedAt" = now() WHERE id = $1`,
        [created.user.id],
      );
      await recordSystemAuditEvent({
        actorEmail: session.user.email,
        actorUserId: session.user.id,
        event: "role_changed",
        ipAddress,
        metadata: {
          from: "user",
          targetEmail: parsed.data.email,
          targetName: parsed.data.name,
          to: "admin",
        },
        targetUserId: created.user.id,
      });
    }

    logSecurityEvent("info", {
      category: "people_account_created",
      ipAddress,
      message: "An administrator added a new company account.",
      metadata: { role, targetEmail: parsed.data.email, targetUserId: created.user.id },
      path: getRequestPathname(request),
      userId: session.user.id,
    });

    return NextResponse.json(
      { ...(await listPeople({ search })), you: session.user.id },
      { headers: noStore, status: 201 },
    );
  } catch (error) {
    if (error instanceof APIError) {
      const code = String(error.body?.code ?? "");

      if (code === "USER_ALREADY_EXISTS" || code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        return NextResponse.json(
          { error: "An account with that email address already exists." },
          { headers: noStore, status: 409 },
        );
      }

      if (code === "PASSWORD_COMPROMISED") {
        return NextResponse.json(
          { error: "That password appeared in a breach. Choose a stronger password." },
          { headers: noStore, status: 400 },
        );
      }

      return NextResponse.json(
        { error: error.body?.message ?? "That employee account could not be created." },
        { headers: noStore, status: 400 },
      );
    }

    logRouteError(error, {
      category: "people_create_failure",
      ipAddress,
      message: "Unexpected failure while creating an employee account.",
      path: getRequestPathname(request),
      userId: session.user.id,
    });

    return NextResponse.json(
      { error: "That employee account could not be created." },
      { headers: noStore, status: 500 },
    );
  }
}

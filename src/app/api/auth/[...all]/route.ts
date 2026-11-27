import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";

import { getAuth } from "@/lib/auth/server";
import { rejectBots } from "@/lib/security/botid";

type AuthHandlers = ReturnType<typeof toNextJsHandler>;

let cachedHandlers: AuthHandlers | null = null;

// Built on the first request rather than at import time, so that `next build`
// does not need a database or auth secret to collect page data.
function getHandlers(): AuthHandlers | null {
  try {
    cachedHandlers ??= toNextJsHandler(getAuth());
    return cachedHandlers;
  } catch (error) {
    console.warn(
      "[auth] Auth handler unavailable:",
      error instanceof Error ? error.message : String(error),
    );
    return null;
  }
}

export function DELETE(request: Request) {
  const handlers = getHandlers();
  if (!handlers) {
    return NextResponse.json({ error: "Auth unavailable" }, { status: 503 });
  }
  return handlers.DELETE(request);
}

export function GET(request: Request) {
  const handlers = getHandlers();
  if (!handlers) {
    // If auth is not ready (e.g. database still connecting), return null session
    const url = new URL(request.url);
    if (url.pathname.includes("get-session") || url.pathname.includes("session")) {
      return NextResponse.json(null);
    }
    return NextResponse.json({ error: "Auth unavailable" }, { status: 503 });
  }
  return handlers.GET(request);
}

export function PATCH(request: Request) {
  const handlers = getHandlers();
  if (!handlers) {
    return NextResponse.json({ error: "Auth unavailable" }, { status: 503 });
  }
  return handlers.PATCH(request);
}

export async function POST(request: Request) {
  // Sign-in, sign-up and the routes that send email are checked by BotID
  // first, where that is turned on.
  const botCheck = await rejectBots(request);
  if (botCheck) {
    return botCheck;
  }

  const handlers = getHandlers();
  if (!handlers) {
    return NextResponse.json(
      { error: "Database is not connected. Please complete setup." },
      { status: 503 },
    );
  }
  return handlers.POST(request);
}

export function PUT(request: Request) {
  const handlers = getHandlers();
  if (!handlers) {
    return NextResponse.json({ error: "Auth unavailable" }, { status: 503 });
  }
  return handlers.PUT(request);
}

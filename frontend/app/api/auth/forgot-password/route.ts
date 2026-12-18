import { NextRequest, NextResponse } from "next/server";
import { config } from "../session";

export async function POST(request: NextRequest) {
  const auth = config();
  if (!auth) return NextResponse.json({ error: "Password recovery is not configured." }, { status: 503 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const email = body && typeof body === "object" && typeof (body as Record<string, unknown>).email === "string"
    ? ((body as Record<string, string>).email).trim()
    : "";
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const redirectTo = new URL("/reset-password", request.nextUrl.origin).toString();
    const response = await fetch(
      auth.url + "/auth/v1/recover?redirect_to=" + encodeURIComponent(redirectTo),
      {
        method: "POST",
        headers: { apikey: auth.key, "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );
    if (!response.ok && response.status !== 429) {
      // Keep the response generic so account existence is not disclosed.
      return NextResponse.json({ message: "If an account exists for that email, a password reset link will be sent." });
    }
    if (response.status === 429) {
      return NextResponse.json({ error: "Too many requests. Please wait before trying again." }, { status: 429 });
    }
    return NextResponse.json({ message: "If an account exists for that email, a password reset link will be sent." });
  } catch {
    return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 503 });
  }
}

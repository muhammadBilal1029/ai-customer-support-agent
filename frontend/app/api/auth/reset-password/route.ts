import { NextRequest, NextResponse } from "next/server";
import { config } from "../session";

export async function POST(request: NextRequest) {
  const auth = config();
  if (!auth) return NextResponse.json({ error: "Password reset is not configured." }, { status: 503 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const values = body as Record<string, unknown>;
  const accessToken = typeof values?.accessToken === "string" ? values.accessToken : "";
  const password = typeof values?.password === "string" ? values.password : "";
  if (!accessToken || accessToken.length > 4096 || password.length < 12 || password.length > 128) {
    return NextResponse.json({ error: "Use a valid reset link and a password of at least 12 characters." }, { status: 400 });
  }

  try {
    const response = await fetch(auth.url + "/auth/v1/user", {
      method: "PUT",
      headers: {
        apikey: auth.key,
        Authorization: "Bearer " + accessToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: "This reset link is invalid or expired. Request a new one." }, { status: 400 });
    }
    return NextResponse.json({ ok: true, message: "Your password has been updated. You can now sign in." });
  } catch {
    return NextResponse.json({ error: "Password reset is temporarily unavailable." }, { status: 503 });
  }
}

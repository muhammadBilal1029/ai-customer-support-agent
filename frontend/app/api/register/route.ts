import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Registration is not configured yet." }, { status: 503 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const data = body as Record<string, unknown>;
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const password = typeof data.password === "string" ? data.password : "";
  const businessName = typeof data.businessName === "string" ? data.businessName.trim() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 128 || businessName.length < 2 || businessName.length > 120) {
    return NextResponse.json({ error: "Enter a valid email, a business name (2–120 characters), and a password of at least 12 characters." }, { status: 400 });
  }
  try {
    const response = await fetch(url + "/auth/v1/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": key },
      body: JSON.stringify({ email, password, data: { business_name: businessName, supportpilot_signup: "true" } }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      // Avoid revealing account existence or upstream internals.
      if (response.status === 429) return NextResponse.json({ error: "Too many attempts. Please try later." }, { status: 429 });
      return NextResponse.json({ error: "Registration could not be completed. Check your details or try again later." }, { status: 400 });
    }
    return NextResponse.json({ message: "Registration request received. Check your email for a confirmation link if email verification is enabled." });
  } catch {
    return NextResponse.json({ error: "Registration is temporarily unavailable." }, { status: 503 });
  }
}

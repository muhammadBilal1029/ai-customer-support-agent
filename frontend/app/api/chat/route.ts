import { NextRequest, NextResponse } from "next/server";
export async function POST(req: NextRequest) {
  let message: unknown;
  try { ({ message } = await req.json()); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (typeof message !== "string" || !message.trim() || message.length > 2000) return NextResponse.json({ error: "Invalid message" }, { status: 400 });
  const backend = process.env.BACKEND_URL;
  if (!backend) return NextResponse.json({ reply: "The support service is not configured yet. Please contact a human agent." });
  try {
    const response = await fetch(`${backend.replace(/\/$/, "")}/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }), signal: AbortSignal.timeout(12000), cache: "no-store" });
    if (!response.ok) throw new Error("Backend unavailable");
    const data = await response.json();
    return NextResponse.json({ reply: typeof data.reply === "string" ? data.reply : "Please contact a human agent.", sources: Array.isArray(data.sources) ? data.sources : [] });
  } catch { return NextResponse.json({ reply: "Support is temporarily unavailable. Please contact a human agent." }); }
}

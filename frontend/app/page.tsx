"use client";
import { useState } from "react";
type Message = { role: "user" | "assistant"; text: string };
export default function Home() {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: "Welcome! Ask a question about our sample store. This is a portfolio demonstration." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const text = input.trim(); if (!text || loading) return;
    setMessages(prev => [...prev, { role: "user", text }]); setInput(""); setLoading(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }) });
      const data: { reply?: string } = await res.json();
      if (!res.ok) throw new Error("Chat service unavailable");
      setMessages(prev => [...prev, { role: "assistant", text: data.reply || "I cannot answer that right now. Please contact support." }]);
    } catch { setMessages(prev => [...prev, { role: "assistant", text: "Sorry, support is temporarily unavailable. Please try again or contact a human agent." }]); }
    finally { setLoading(false); }
  }
  return <main className="shell"><header><h1>SupportPilot AI</h1><p>Customer support automation · Portfolio demo</p></header><section className="chat" aria-label="Customer support chat"><div className="messages" aria-live="polite">{messages.map((m,i)=><div key={i} className={`bubble ${m.role}`}>{m.text}</div>)}{loading && <div className="bubble assistant">Thinking…</div>}</div><form className="composer" onSubmit={send}><input aria-label="Your message" value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask a question…" maxLength={2000}/><button disabled={loading || !input.trim()} type="submit">Send</button></form></section><p className="notice">Demo only. No real order, payment, or customer information is available.</p></main>;
}

"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setResult("");
    try {
      const response = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessName, email, password }) });
      const data: { message?: string; error?: string } = await response.json();
      setResult(data.message || data.error || "Unable to register.");
      if (response.ok) setPassword("");
    } catch { setResult("Registration is temporarily unavailable."); }
    finally { setBusy(false); }
  }
  return <main className="shell"><header><h1>Register your business</h1><p>SupportPilot AI · Business account</p></header>
    <section className="chat" style={{padding:24, minHeight:"auto"}}>
      <form onSubmit={submit} style={{display:"grid",gap:16,maxWidth:480}}>
        <label>Business name<input required minLength={2} maxLength={120} autoComplete="organization" value={businessName} onChange={e=>setBusinessName(e.target.value)}/></label>
        <label>Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <label>Password (12+ characters)<input required type="password" minLength={12} maxLength={128} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <button type="submit" disabled={busy}>{busy?"Registering…":"Create business account"}</button>
        {result && <p role="status">{result}</p>}
      </form>
    </section>
    <p className="notice">The business dashboard and login are coming next. <Link href="/">Return to demo chat</Link>.</p>
  </main>;
}

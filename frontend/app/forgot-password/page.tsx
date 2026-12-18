"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to send the reset link.");
        return;
      }
      setMessage(data.message || "Check your email for a password reset link.");
    } catch {
      setError("Password recovery is temporarily unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <nav className="topbar"><div className="nav-inner">
        <Link className="brand" href="/"><span className="brand-icon">✦</span>SupportPilot AI</Link>
      </div></nav>
      <main className="shell"><div className="auth-layout">
        <section className="auth-panel">
          <p className="eyebrow">Account recovery</p>
          <h1 className="page-title">Forgot your password?</h1>
          <p className="subtitle">Enter the work email associated with your account. We’ll send you a secure link to reset your password.</p>
          <form className="auth-form" onSubmit={submit}>
            <label className="field">Work email
              <input type="email" required autoComplete="email" maxLength={254} value={email}
                onChange={event => setEmail(event.target.value)} placeholder="you@company.com" />
            </label>
            <button className="primary-btn" type="submit" disabled={busy}>
              {busy ? "Sending link…" : "Send reset link →"}
            </button>
            {message && <div className="form-status" role="status">{message}</div>}
            {error && <div className="form-status" role="alert" style={{ color: "#a33b32", background: "#fff2f0" }}>{error}</div>}
          </form>
          <p className="auth-footer"><Link href="/login">← Back to sign in</Link></p>
        </section>
        <aside className="auth-aside">
          <span className="aside-tag">✦ Secure account recovery</span>
          <h2 className="aside-title">Get back to<br/>your workspace.</h2>
          <p className="aside-copy">We’ll email a one-time recovery link. For your security, reset links expire and can only be used to update your password.</p>
        </aside>
      </div></main>
    </>
  );
}

"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [accessToken, setAccessToken] = useState("");
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const token = hash.get("access_token") || "";
    const type = hash.get("type");
    if (token && type === "recovery") {
      setAccessToken(token);
      setReady(true);
      // Remove the recovery token from the address bar after reading it.
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } else {
      setError("This reset link is invalid or expired. Request a new one.");
      setReady(true);
    }
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (password.length < 12) {
      setError("Your password must be at least 12 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to update your password.");
        return;
      }
      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("Password reset is temporarily unavailable. Please try again.");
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
          <h1 className="page-title">Set a new password</h1>
          <p className="subtitle">Choose a new password for your SupportPilot workspace.</p>
          {success ? (
            <div className="auth-form">
              <div className="form-status" role="status">Your password has been updated successfully.</div>
              <Link className="primary-btn" href="/login">Continue to sign in →</Link>
            </div>
          ) : !ready ? (
            <p className="form-note">Checking your secure reset link…</p>
          ) : accessToken ? (
            <form className="auth-form" onSubmit={submit}>
              <label className="field">New password
                <input type="password" required minLength={12} maxLength={128} autoComplete="new-password"
                  value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 12 characters" />
              </label>
              <label className="field">Confirm new password
                <input type="password" required minLength={12} maxLength={128} autoComplete="new-password"
                  value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Enter your new password again" />
              </label>
              <button className="primary-btn" type="submit" disabled={busy}>{busy ? "Updating password…" : "Update password →"}</button>
            </form>
          ) : null}
          {error && <div className="form-status" role="alert" style={{ color: "#a33b32", background: "#fff2f0" }}>{error}</div>}
          <p className="auth-footer"><Link href="/forgot-password">Request another reset link</Link> · <Link href="/login">Back to sign in</Link></p>
        </section>
        <aside className="auth-aside">
          <span className="aside-tag">✦ Secure account recovery</span>
          <h2 className="aside-title">One more step<br/>to get started.</h2>
          <p className="aside-copy">Use a strong password that you don’t use on other websites.</p>
        </aside>
      </div></main>
    </>
  );
}

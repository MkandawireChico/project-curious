"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LockKeyhole, Sparkles } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const router = useRouter();

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    if (!supabase) {
      setError("Supabase isn't configured yet.");
      setBusy(false);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError("Sign-in failed. Check your email and password.");
      setBusy(false);
      return;
    }
    router.push("/admin");
    setBusy(false);
  }

  async function signInWithGoogle() {
    setError("");
    if (!supabase) {
      setError("Supabase isn't configured yet.");
      return;
    }
    setGoogleBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError("Google sign-in could not start. Please try again.");
      setGoogleBusy(false);
    }
  }

  return (
    <main className="shell">
      <div className="ambient a1" />
      <div className="ambient a2" />
      <section className="panel login">
        <div className="symbol"><LockKeyhole size={22} /></div>
        <p className="eyebrow">RESTRICTED ACCESS</p>
        <h1>Your private<br /><em>corner.</em></h1>
        <p className="sub">Sign in to view the responses.</p>

        <button className="primary full" type="button" onClick={signInWithGoogle} disabled={googleBusy || busy}>
          <span aria-hidden="true" style={{ fontWeight: 700, fontSize: 18 }}>G</span>
          {googleBusy ? "Connecting to Google..." : "Continue with Google"}
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "22px 0", color: "var(--muted)", fontSize: 12 }}>
          <span style={{ height: 1, flex: 1, background: "var(--line)" }} />
          OR USE EMAIL
          <span style={{ height: 1, flex: 1, background: "var(--line)" }} />
        </div>

        <form onSubmit={signIn}>
          <label>Email address</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" />
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Your password" />
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary full" disabled={busy || googleBusy}>
            {busy ? "Signing in..." : "Enter dashboard"} <Sparkles size={16} />
          </button>
        </form>
      </section>
    </main>
  );
}

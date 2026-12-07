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

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError("Sign-in failed. Check your email and password.");
      setBusy(false);
      return;
    }

    router.replace("/admin");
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

        <form onSubmit={signIn}>
          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="username"
            placeholder="you@example.com"
          />
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="Your password"
          />
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary full" disabled={busy}>
            {busy ? "Signing in..." : "Enter dashboard"} <Sparkles size={16} />
          </button>
        </form>
      </section>
    </main>
  );
}

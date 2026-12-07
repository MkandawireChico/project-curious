"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Completing secure sign-in...");

  useEffect(() => {
    let active = true;

    async function completeSignIn() {
      if (!supabase) {
        setMessage("Sign-in configuration is missing. Return to the login page.");
        return;
      }

      const authError = searchParams.get("error_description") || searchParams.get("error");
      if (authError) {
        setMessage("Google sign-in was not completed. Return to the login page and try again.");
        return;
      }

      const code = searchParams.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setMessage("We could not complete your Google session. Return to the login page and try again.");
          return;
        }
      }

      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session) {
        setMessage("No active session was found. Return to the login page and try again.");
        return;
      }

      if (active) router.replace("/admin");
    }

    completeSignIn();
    return () => { active = false; };
  }, [router, searchParams]);

  return (
    <main className="shell">
      <section className="panel login">
        <p className="eyebrow">PROJECT CURIOUS</p>
        <h1>One moment.</h1>
        <p className="sub" role="status">{message}</p>
        <a className="primary full" href="/login">Return to sign in</a>
      </section>
    </main>
  );
}

export default function AuthCallback() {
  return <Suspense fallback={<main className="shell"><section className="panel login"><p className="sub">Preparing secure sign-in...</p></section></main>}><CallbackContent /></Suspense>;
}

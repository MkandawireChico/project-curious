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
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (!active) return;
        if (error || !data.session) {
          setMessage("Google returned, but we could not establish your session. Return to sign in and try again.");
          return;
        }
        router.replace("/admin");
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error || !data.session) {
        setMessage("The sign-in link is incomplete or expired. Return to sign in and try again.");
        return;
      }
      router.replace("/admin");
    }

    completeSignIn().catch(() => {
      if (active) setMessage("We could not complete secure sign-in. Return to sign in and try again.");
    });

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
  return (
    <Suspense fallback={<main className="shell"><section className="panel login"><p className="sub">Preparing secure sign-in...</p></section></main>}>
      <CallbackContent />
    </Suspense>
  );
}

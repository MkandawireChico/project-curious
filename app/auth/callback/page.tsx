"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Completing secure sign-in...");

  useEffect(() => {
    if (!supabase) {
      setMessage("Sign-in configuration is missing. Return to the login page.");
      return;
    }

    const authError = searchParams.get("error_description") || searchParams.get("error");
    if (authError) {
      setMessage("Google sign-in was not completed. Return to the login page and try again.");
      return;
    }

    let active = true;
    let completed = false;

    const finish = () => {
      if (!active || completed) return;
      completed = true;
      router.replace("/admin");
    };

    // Supabase automatically exchanges the OAuth code during client initialization.
    // Listen for the resulting session instead of exchanging the same code twice.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED")) {
        finish();
      }
    });

    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!active || completed) return;
      if (session) {
        finish();
      } else if (error) {
        setMessage("We could not verify your Google session. Return to sign in and try again.");
      }
    }).catch(() => {
      if (active) setMessage("We could not verify your Google session. Return to sign in and try again.");
    });

    const timeout = window.setTimeout(() => {
      if (active && !completed) {
        setMessage("Google returned, but Supabase did not establish a session. Please return to sign in and try again.");
      }
    }, 12000);

    return () => {
      active = false;
      window.clearTimeout(timeout);
      subscription.unsubscribe();
    };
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

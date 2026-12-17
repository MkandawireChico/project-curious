"use client";

import { Sparkles } from "lucide-react";

export default function Home() {
  return (
    <main className="shell">
      <div className="ambient a1" />
      <div className="ambient a2" />
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark"><Sparkles size={15} /></span>
          PROJECT <b>CURIOUS</b>
        </div>
        <span className="top-note">A PRIVATE CONVERSATION</span>
      </header>
      <section className="panel hero">
        <div className="orb"><div className="orb-inner"><Sparkles size={27} /></div></div>
        <p className="eyebrow">A LITTLE PAUSE</p>
        <h1>Stay<br /><em>curious.</em></h1>
        <p className="sub">There’s nothing to answer right now. Come back soon.</p>
        <div className="hero-meta"><span><span className="dot" /> More to come</span><span>Take your time</span></div>
      </section>
      <footer className="footer">
        <span>MADE WITH A LITTLE CURIOSITY</span>
        <span>✳ &nbsp; 2026</span>
      </footer>
    </main>
  );
}

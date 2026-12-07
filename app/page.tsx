"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";

const questions = [
  { id: "q01", eyebrow: "CAREER DAYDREAMS", title: "If money wasn't a concern, what job or career would you happily wake up for every day?" },
  { id: "q02", eyebrow: "BIG DREAM ENERGY", title: "What's one goal you genuinely want to achieve in the next five years?" },
  { id: "q03", eyebrow: "A NEW SKILL", title: "If you could master one skill overnight, what would you choose?" },
  { id: "q04", eyebrow: "THE BUSINESS BOSS", title: "If you had to start a business tomorrow with a small budget, what would you sell?" },
  { id: "q05", eyebrow: "A LITTLE THROWBACK", title: "What did younger you think you would become, and how close were they?" },
  { id: "q06", eyebrow: "IMPORTANT RESEARCH", title: "What's a completely useless talent you have, or wish you had?" },
  { id: "q07", eyebrow: "WORKPLACE RULES", title: "Would you rather have a four-day work week, work from anywhere, or get paid to do your favourite hobby?" },
  { id: "q08", eyebrow: "MAIN CHARACTER MOMENT", title: "If your life were a comedy series, what would the title be?" },
  { id: "q09", eyebrow: "UNLIMITED POWER", title: "If you could teleport anywhere for lunch today, where are we going and what's on the menu?" },
  { id: "q10", eyebrow: "THE MOST IMPORTANT QUESTION", title: "What's one small thing that can turn a bad day into a good one for you?" }
];

export default function Home() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [responseId, setResponseId] = useState<string | null>(null);
  const [draftToken, setDraftToken] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const current = questions[step];
  const value = answers[current?.id] || "";
  const update = (next: string) => setAnswers(prev => ({ ...prev, [current.id]: next }));

  async function begin() {
    if (!supabase) return;
    setSending(true); setError("");
    const token = crypto.randomUUID();
    const id = crypto.randomUUID();
    const { error: insertError } = await supabase.from("curious_responses").insert({
      id, respondent_name: "Anonymous", answers: {}, consent_given: false, draft_token: token
    });
    if (insertError) {
      setError("Something went wrong while starting. Please try again.");
      setSending(false); return;
    }
    setResponseId(id); setDraftToken(token); setStep(0); setSending(false);
  }

  async function advance() {
    if (!value.trim() || !responseId || !draftToken || !supabase || saving) return;
    setSaving(true); setError("");
    const { data, error: saveError } = await supabase.rpc("save_curious_answer", {
      p_response_id: responseId, p_draft_token: draftToken,
      p_question_id: current.id, p_answer: value.trim()
    });
    if (saveError || data !== true) {
      setError("Your answer wasn't saved. Please try again before continuing.");
      setSaving(false); return;
    }
    setSaving(false);
    if (step === questions.length - 1) setDone(true);
    else setStep(step + 1);
  }

  if (started && !responseId && !done) return <main className="shell">
    <div className="ambient a1"/><div className="ambient a2"/>
    <header className="topbar"><div className="brand"><span className="brand-mark"><Sparkles size={15}/></span> PROJECT <b>CURIOUS</b></div><span className="top-note">A PRIVATE CONVERSATION</span></header>
    <section className="panel questionnaire">
      <button className="back" onClick={() => setStarted(false)}><ArrowLeft size={16}/> Back</button>
      <p className="eyebrow" style={{marginTop:30}}>LET'S BEGIN</p>
      <h2>Take your time.</h2>
      <p className="sub" style={{margin:"-12px 0 25px"}}>Answer each question in your own words.</p>
      {error && <p className="error">{error}</p>}
      <button className="primary full" disabled={sending} onClick={begin}>{sending?"Getting things ready...":"Continue"} <ArrowRight size={17}/></button>
    </section>
    <footer className="footer"><span>MADE WITH A LITTLE CURIOSITY</span><span>✳ &nbsp; 2026</span></footer>
  </main>;

  if (done) return <main className="shell"><div className="ambient a1"/><div className="ambient a2"/><section className="panel finish"><div className="symbol"><Check size={25}/></div><p className="eyebrow">TRANSMISSION RECEIVED</p><h1>Well, that was<br/><em>interesting.</em></h1><p className="sub">Thanks for taking a little time to answer these. Your responses have been sent safely.</p><div className="signature">— Project Curious <Sparkles size={14}/></div></section></main>;

  return <main className="shell">
    <div className="ambient a1"/><div className="ambient a2"/>
    <header className="topbar"><div className="brand"><span className="brand-mark"><Sparkles size={15}/></span> PROJECT <b>CURIOUS</b></div><span className="top-note">A PRIVATE CONVERSATION</span></header>
    {!started ? <section className="panel hero">
      <div className="orb"><div className="orb-inner"><Sparkles size={27}/></div></div>
      <p className="eyebrow">YOU'VE BEEN INVITED</p>
      <h1>Let's have a little<br/><em>fun with this.</em></h1>
      <p className="sub">Nothing serious to investigate here. Just ten light questions about dreams, work, random thoughts and the little things that make you smile.</p>
      <div className="hero-meta"><span><span className="dot"/> 10 questions</span><span>Take your time</span></div>
      <button className="primary" onClick={() => setStarted(true)}>Let's begin <ArrowRight size={17}/></button>
    </section> : <section className="panel questionnaire">
      <div className="progress-head"><button className="back" onClick={() => step === 0 ? setStarted(false) : setStep(step - 1)}><ArrowLeft size={16}/> Back</button><span>{String(step+1).padStart(2,"0")} <i>/</i> {String(questions.length).padStart(2,"0")}</span></div>
      <div className="progress"><span style={{width: `${((step+1)/questions.length)*100}%`}}/></div>
      <p className="eyebrow">{current.eyebrow}</p><h2>{current.title}</h2>
      <textarea value={value} onChange={e => update(e.target.value)} placeholder="Take your time. Answer in your own words..." rows={5}/>
      <div className="step-actions"><button className="primary" disabled={!value.trim() || saving} onClick={advance}>{saving?"Saving...":step===questions.length-1?"Finish":"Continue"} <ArrowRight size={17}/></button></div>
      {error && <p className="error">{error}</p>}
    </section>}
    <footer className="footer"><span>MADE WITH A LITTLE CURIOSITY</span><span>✳ &nbsp; 2026</span></footer>
  </main>;
}

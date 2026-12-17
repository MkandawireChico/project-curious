"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";

const questions = [
  { id: "v2_q01", eyebrow: "STARTING WITH THE TIMELINE", title: "When was the last time you had sex, and how recent was it?" },
  { id: "v2_q02", eyebrow: "A STRAIGHTFORWARD QUESTION", title: "What's your body count?" },
  { id: "v2_q03", eyebrow: "WHERE THINGS STAND", title: "Are you still in any form of relationship or situationship with your ex right now?" },
  { id: "v2_q04", eyebrow: "THE TIMELINE", title: "When did you and your ex officially break up (exact month and year)?" },
  { id: "v2_q05", eyebrow: "SINCE MAY", title: "Have you had sex with anyone else between May and now?" },
  { id: "v2_q06", eyebrow: "A FOLLOW-UP", title: "How many guys have you given a blowjob to, and when was the last time?" },
  { id: "v2_q07", eyebrow: "ABOUT THE LAST PERSON", title: "Was the last person you slept with your ex?" },
  { id: "v2_q08", eyebrow: "DATES AND FIRST IMPRESSIONS", title: "When was the last time you went on a date with a guy, and when was the last time you kissed someone?" },
  { id: "v2_q09", eyebrow: "ANYTHING ELSE", title: "Is there anything else you've told me about your past that isn't true?" },
  { id: "v2_q10", eyebrow: "WHERE THINGS STAND NOW", title: "Are you talking to someone who likes you or sees you as a potential partner besides me?" },
  { id: "v2_q11", eyebrow: "ONE LAST QUESTION", title: "Have you ever had raw sex?" }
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
      <h1>Let's talk<br/><em>openly.</em></h1>
      <p className="sub">A few personal questions about the past and where things stand. Take your time and answer each one in your own words.</p>
      <div className="hero-meta"><span><span className="dot"/> 11 questions</span><span>Take your time</span></div>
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

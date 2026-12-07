"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";

const questions = [
  { id: "first_impression", type: "choice", eyebrow: "A LITTLE WARM-UP", title: "When you meet someone new, what usually makes you want to know them better?", options: ["Their sense of humour", "How they think", "Their confidence", "The little things they notice"] },
  { id: "ideal_evening", type: "choice", eyebrow: "THE SMALL DETAILS", title: "An unexpectedly free evening. What's your kind of plan?", options: ["A good movie and snacks", "A spontaneous little adventure", "Deep conversations that lose track of time", "Peace, music and my own space"] },
  { id: "communication", type: "choice", eyebrow: "GETTING TO KNOW YOU", title: "What's your favourite way to keep in touch with someone?", options: ["Long calls", "Random texts throughout the day", "Voice notes", "Seeing each other in person"] },
  { id: "green_flag", type: "choice", eyebrow: "IMPORTANT THINGS", title: "Which quality do you appreciate most in a person?", options: ["Consistency", "Kindness", "A good sense of humour", "Ambition"] },
  { id: "spontaneous", type: "choice", eyebrow: "A HYPOTHETICAL", title: "You get a surprise day off. What are you most likely to do?", options: ["Go somewhere I've never been", "Catch up with people I love", "Try something I've never done", "Enjoy a quiet day with no plans"] },
  { id: "your_question", type: "text", eyebrow: "YOUR TURN", title: "What's something people often misunderstand about you?", placeholder: "Tell me in your own words..." },
  { id: "ask_me", type: "text", eyebrow: "ONE LAST THING", title: "And what would you like to ask me?", placeholder: "No question is too random..." }
];

export default function Home() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const current = questions[step];
  const value = answers[current?.id] || "";
  const update = (next: string) => setAnswers(prev => ({ ...prev, [current.id]: next }));

  async function submit() {
    if (!name.trim() || !consent) return;
    setSending(true); setError("");
    if (!supabase) {
      setError("The experience isn't connected yet. Please try again later.");
      setSending(false); return;
    }
    const { error: insertError } = await supabase.from("curious_responses").insert({
      respondent_name: name.trim(),
      answers,
      consent_given: true
    });
    if (insertError) {
      setError("Something went wrong while sending your answers. Please try again.");
      setSending(false); return;
    }
    setDone(true); setSending(false);
  }

  if (step >= questions.length && !done) return <main className="shell">
    <div className="ambient a1"/><div className="ambient a2"/>
    <header className="topbar"><div className="brand"><span className="brand-mark"><Sparkles size={15}/></span> PROJECT <b>CURIOUS</b></div><span className="top-note">ONE LAST STEP</span></header>
    <section className="panel questionnaire">
      <button className="back" onClick={() => setStep(questions.length-1)}><ArrowLeft size={16}/> Back to last question</button>
      <p className="eyebrow" style={{marginTop:30}}>BEFORE YOU GO</p>
      <h2>Who do we have to thank for these answers?</h2>
      <p className="sub" style={{margin:"-12px 0 25px"}}>Your name helps keep the responses together.</p>
      <label className="form-label">Your name</label>
      <input className="name-input" value={name} onChange={e=>setName(e.target.value)} placeholder="What should I call you?"/>
      <label className="consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>I understand my answers will be sent to the person who shared this link.</span></label>
      {error && <p className="error">{error}</p>}
      <button className="primary full" disabled={!name.trim() || !consent || sending} onClick={submit}>{sending?"Sending your answers...":"Send my answers"} <Send size={16}/></button>
      <p className="micro">Your answers are shared with the person who invited you.</p>
    </section>
    <footer className="footer"><span>MADE WITH A LITTLE CURIOSITY</span><span>✳ &nbsp; 2026</span></footer>
  </main>;

  if (done) return <main className="shell"><div className="ambient a1"/><div className="ambient a2"/><section className="panel finish"><div className="symbol"><Check size={25}/></div><p className="eyebrow">TRANSMISSION RECEIVED</p><h1>Well, that was<br/><em>interesting.</em></h1><p className="sub">Thanks for taking a little time to answer these. Your responses have been sent safely.</p><div className="signature">— Project Curious <Sparkles size={14}/></div></section></main>;

  return <main className="shell">
    <div className="ambient a1"/><div className="ambient a2"/>
    <header className="topbar"><div className="brand"><span className="brand-mark"><Sparkles size={15}/></span> PROJECT <b>CURIOUS</b></div><span className="top-note">A PRIVATE LITTLE EXPERIMENT</span></header>
    {!started ? <section className="panel hero">
      <div className="orb"><div className="orb-inner"><Sparkles size={27}/></div></div>
      <p className="eyebrow">YOU'VE BEEN INVITED</p>
      <h1>Some things are<br/>better <em>discovered.</em></h1>
      <p className="sub">A few questions. A little curiosity. Nothing too serious, unless you make it interesting.</p>
      <div className="hero-meta"><span><span className="dot"/> 7 thoughtful questions</span><span>About 3 minutes</span></div>
      <button className="primary" onClick={() => setStarted(true)}>I'm curious <ArrowRight size={17}/></button>
      <p className="micro">No right answers. No pressure. Just you.</p>
    </section> : <section className="panel questionnaire">
      <div className="progress-head"><button className="back" onClick={() => step === 0 ? setStarted(false) : setStep(step - 1)}><ArrowLeft size={16}/> Back</button><span>{String(step+1).padStart(2,"0")} <i>/</i> {String(questions.length).padStart(2,"0")}</span></div>
      <div className="progress"><span style={{width: `${((step+1)/questions.length)*100}%`}}/></div>
      <p className="eyebrow">{current.eyebrow}</p><h2>{current.title}</h2>
      {current.type === "choice" ? <div className="options">{(current as any).options.map((option:string,i:number) => <button key={option} className={`option ${value===option?"selected":""}`} onClick={() => update(option)}><span className="option-index">0{i+1}</span>{option}<span className="radio">{value===option && <Check size={13}/>}</span></button>)}</div> : <textarea value={value} onChange={e => update(e.target.value)} placeholder={(current as any).placeholder} rows={4}/>}
      <div className="step-actions"><button className="primary" disabled={!value.trim()} onClick={() => setStep(step+1)}>{step===questions.length-1?"Almost there":"Continue"} <ArrowRight size={17}/></button></div>
      <p className="micro">Take your time. There's no timer here.</p>
    </section>}
    <footer className="footer"><span>MADE WITH A LITTLE CURIOSITY</span><span>✳ &nbsp; 2026</span></footer>
  </main>;
}

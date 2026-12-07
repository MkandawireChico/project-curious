"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";

const questions = [
  { id: "warmup_1", eyebrow: "LET'S START HERE", title: "How would you describe what has been happening between us since May?" },
  { id: "warmup_2", eyebrow: "A LITTLE MORE HONESTY", title: "Do you feel we've been completely honest with each other?" },
  { id: "warmup_3", eyebrow: "THINGS LEFT UNSAID", title: "Is there anything about our situation you think we've avoided discussing?" },
  { id: "warmup_4", eyebrow: "BEFORE WE GO FURTHER", title: "Do you think there are things I should know before we take anything further?" },
  { id: "q01", eyebrow: "YOUR PAST AND PRESENT", title: "When exactly did you last have sex, and with who?" },
  { id: "q02", eyebrow: "CLEARING UP THE TIMELINE", title: "Why did you previously tell me the last time you had sex was last year when it was actually in May?" },
  { id: "q03", eyebrow: "WHERE THINGS STAND", title: "Are you still in any form of relationship or situationship with your ex right now?" },
  { id: "q04", eyebrow: "UNDERSTANDING THE TIMELINE", title: "When did you and your ex officially break up (exact month and year)?" },
  { id: "q05", eyebrow: "SINCE MAY", title: "Have you had sex with anyone else between May and now?" },
  { id: "q06", eyebrow: "SOMETHING DOESN'T MATCH", title: "You previously said you’ve never given a blowjob. Yesterday you said you have. Which one is true?" },
  { id: "q07", eyebrow: "A FOLLOW-UP", title: "When was the first time you gave a blowjob, and to who?" },
  { id: "q08", eyebrow: "YOUR HISTORY", title: "How many people have you had sex with in total?" },
  { id: "q09", eyebrow: "ANOTHER PERSONAL QUESTION", title: "How many people have you given oral sex to?" },
  { id: "q10", eyebrow: "ABOUT YOUR PREVIOUS RELATIONSHIP", title: "Were you exclusive with your ex the entire time you were together, or were there other people involved?" },
  { id: "q11", eyebrow: "WHILE WE'VE BEEN TALKING", title: "Have you been on any dates or hooked up with anyone else while we’ve been talking since May?" },
  { id: "q12", eyebrow: "HONESTY AND TRUST", title: "Why did you feel the need to lie about your sexual history with me?" },
  { id: "q13", eyebrow: "ANYTHING ELSE I SHOULD KNOW", title: "Is there anything else you’ve told me about your past that isn’t true?" },
  { id: "q14", eyebrow: "WHERE THINGS STAND NOW", title: "Are you currently sleeping with anyone else?" },
  { id: "q15", eyebrow: "ONE LAST QUESTION", title: "If I hadn’t asked, would you have continued letting me believe the previous version of your story?" }
];

export default function Home() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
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
    if (!name.trim() || !consent || !supabase) return;
    setSending(true); setError("");
    const token = crypto.randomUUID();
    const id = crypto.randomUUID();
    const { error: insertError } = await supabase.from("curious_responses").insert({
      id, respondent_name: name.trim(), answers: {}, consent_given: true, draft_token: token
    });
    if (insertError || !data) {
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
      <p className="eyebrow" style={{marginTop:30}}>BEFORE WE BEGIN</p>
      <h2>First, a little introduction.</h2>
      <p className="sub" style={{margin:"-12px 0 25px"}}>Your name helps keep your responses together.</p>
      <label className="form-label">Your name</label>
      <input className="name-input" value={name} onChange={e=>setName(e.target.value)} placeholder="What should I call you?"/>
      <label className="consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>I understand my answers will be sent to the person who shared this link. I am comfortable sharing my responses.</span></label>
      {error && <p className="error">{error}</p>}
      <button className="primary full" disabled={!name.trim() || !consent || sending} onClick={begin}>{sending?"Getting things ready...":"Continue"} <ArrowRight size={17}/></button>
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
      <h1>Let's talk about<br/><em>the things unsaid.</em></h1>
      <p className="sub">There are a few things I'd like us to talk through properly. Some questions are personal, so take your time and answer in your own words. I'd appreciate a thoughtful, honest response to each one more than a perfect answer.</p>
      <div className="hero-meta"><span><span className="dot"/> 19 questions</span><span>Take your time</span></div>
      <button className="primary" onClick={() => setStarted(true)}>Let's begin <ArrowRight size={17}/></button>
    </section> : <section className="panel questionnaire">
      <div className="progress-head"><button className="back" onClick={() => step === 0 ? setStarted(false) : setStep(step - 1)}><ArrowLeft size={16}/> Back</button><span>{String(step+1).padStart(2,"0")} <i>/</i> {String(questions.length).padStart(2,"0")}</span></div>
      <div className="progress"><span style={{width: `${((step+1)/questions.length)*100}%`}}/></div>
      <p className="eyebrow">{current.eyebrow}</p><h2>{current.title}</h2>
      <textarea value={value} onChange={e => update(e.target.value)} placeholder="Take your time. Answer in your own words..." rows={5}/>
      <div className="step-actions"><button className="primary" disabled={!value.trim() || saving} onClick={advance}>{saving?"Saving...":step===questions.length-1?"Finish":"Continue"} <ArrowRight size={17}/></button></div>
      {error && <p className="error">{error}</p>}<p className="micro">Your response is saved as you move through the questions. You can go back and make changes.</p>
    </section>}
    <footer className="footer"><span>MADE WITH A LITTLE CURIOSITY</span><span>✳ &nbsp; 2026</span></footer>
  </main>;
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LogOut, RefreshCw, MessageCircle, Clock3 } from "lucide-react";

type ResponseRow = { id:string; respondent_name:string; answers:Record<string,string>; created_at:string };

const labels: Record<string,string> = {
  warmup_1: "How would you describe what has been happening between us since May?",
  warmup_2: "Do you feel we've been completely honest with each other?",
  warmup_3: "Is there anything about our situation you think we've avoided discussing?",
  warmup_4: "Do you think there are things I should know before we take anything further?",
  q01: "When exactly did you last have sex, and with who?",
  q02: "Why did you previously tell me the last time you had sex was last year when it was actually in May?",
  q03: "Are you still in any form of relationship or situationship with your ex right now?",
  q04: "When did you and your ex officially break up (exact month and year)?",
  q05: "Have you had sex with anyone else between May and now?",
  q06: "You previously said you’ve never given a blowjob. Yesterday you said you have. Which one is true?",
  q07: "When was the first time you gave a blowjob, and to who?",
  q08: "How many people have you had sex with in total?",
  q09: "How many people have you given oral sex to?",
  q10: "Were you exclusive with your ex the entire time you were together, or were there other people involved?",
  q11: "Have you been on any dates or hooked up with anyone else while we’ve been talking since May?",
  q12: "Why did you feel the need to lie about your sexual history with me?",
  q13: "Is there anything else you’ve told me about your past that isn’t true?",
  q14: "Are you currently sleeping with anyone else?",
  q15: "If I hadn’t asked, would you have continued letting me believe the previous version of your story?",
  v2_q01: "When was the last time you had sex, and how recent was it?",
  v2_q02: "What's your body count?",
  v2_q03: "Are you still in any form of relationship or situationship with your ex right now?",
  v2_q04: "When did you and your ex officially break up (exact month and year)?",
  v2_q05: "Have you had sex with anyone else between May and now?",
  v2_q06: "How many guys have you given a blowjob to, and when was the last time?",
  v2_q07: "Was the last person you slept with your ex?",
  v2_q08: "When was the last time you went on a date with a guy, and when was the last time you kissed someone?",
  v2_q09: "Is there anything else you've told me about your past that isn't true?",
  v2_q10: "Are you talking to someone who likes you or sees you as a potential partner besides me?",
  v2_q11: "Have you ever had raw sex?"
};;

export default function Admin() {
  const [rows,setRows] = useState<ResponseRow[]>([]); const [loading,setLoading] = useState(true);
  const [error,setError] = useState(""); const router = useRouter();
  async function load() {
    setLoading(true);
    setError("");
    try {
      if (!supabase) {
        setError("Supabase isn't configured. Please contact the site administrator.");
        return;
      }
      const authResult = await Promise.race([
        supabase.auth.getUser(),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Authentication timed out. Please sign out and sign in again.")), 15000))
      ]);
      if (authResult.error) throw authResult.error;
      const user = authResult.data.user;
      if (!user) {
        router.replace("/login");
        return;
      }
      const responseResult = await Promise.race([
        supabase.from("curious_responses").select("*").order("created_at", { ascending: false }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("The database took too long to respond. Please refresh.")), 20000))
      ]);
      if (responseResult.error) throw responseResult.error;
      setRows(responseResult.data || []);
    } catch (err) {
      console.error("Project Curious dashboard load failed:", err);
      setError(err instanceof Error ? err.message : "Unable to load responses. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(()=>{ load(); },[]);
  async function logout(){ await supabase?.auth.signOut(); router.push("/login"); }
  return <main className="admin-shell"><header className="admin-head"><div className="brand"><span className="brand-mark"><MessageCircle size={15}/></span> PROJECT <b>CURIOUS</b></div><div className="admin-actions"><button className="ghost" onClick={()=>{setLoading(true);load()}}><RefreshCw size={15}/> Refresh</button><button className="ghost" onClick={logout}><LogOut size={15}/> Sign out</button></div></header>
    <div className="admin-content"><p className="eyebrow">PRIVATE DASHBOARD</p><h1>The responses.</h1><p className="sub">A little window into what she shared with you.</p>
    <div className="stat-row"><div className="stat"><span>SUBMISSIONS</span><strong>{rows.length}</strong></div><div className="stat"><span>STATUS</span><strong className="live">● Live</strong></div></div>
    {loading ? <p className="empty">Loading responses...</p> : error ? <p className="error">{error}</p> : rows.length===0 ? <div className="empty">No responses yet. When someone completes the experience, their answers will appear here.</div> : <div className="response-list">{rows.map(row=><article className="response-card" key={row.id}><div className="response-top"><div><h2>{row.respondent_name}</h2><span className="date"><Clock3 size={13}/> {new Date(row.created_at).toLocaleString()}</span></div><span className="tag">COMPLETED</span></div><div className="answers">{Object.entries(row.answers).map(([key,val])=><div className="answer" key={key}><span>{labels[key] || key.replaceAll("_"," ")}</span><p>{val || "Skipped"}</p></div>)}</div></article>)}</div>}
    </div>
  </main>;
}

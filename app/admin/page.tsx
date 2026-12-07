"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LogOut, RefreshCw, MessageCircle, Clock3 } from "lucide-react";

type ResponseRow = { id:string; respondent_name:string; answers:Record<string,string>; created_at:string };

export default function Admin() {
  const [rows,setRows] = useState<ResponseRow[]>([]); const [loading,setLoading] = useState(true);
  const [error,setError] = useState(""); const router = useRouter();
  async function load() {
    if (!supabase) { setError("Supabase isn't configured."); setLoading(false); return; }
    const { data:{user} } = await supabase.auth.getUser();
    if (!user) { router.replace("/login"); return; }
    const {data,error} = await supabase.from("curious_responses").select("*").order("created_at",{ascending:false});
    if (error) setError("Unable to load responses. Check your database policies.");
    else setRows(data || []);
    setLoading(false);
  }
  useEffect(()=>{ load(); },[]);
  async function logout(){ await supabase?.auth.signOut(); router.push("/login"); }
  return <main className="admin-shell"><header className="admin-head"><div className="brand"><span className="brand-mark"><MessageCircle size={15}/></span> PROJECT <b>CURIOUS</b></div><div className="admin-actions"><button className="ghost" onClick={()=>{setLoading(true);load()}}><RefreshCw size={15}/> Refresh</button><button className="ghost" onClick={logout}><LogOut size={15}/> Sign out</button></div></header>
    <div className="admin-content"><p className="eyebrow">PRIVATE DASHBOARD</p><h1>The responses.</h1><p className="sub">A little window into what she shared with you.</p>
    <div className="stat-row"><div className="stat"><span>SUBMISSIONS</span><strong>{rows.length}</strong></div><div className="stat"><span>STATUS</span><strong className="live">● Live</strong></div></div>
    {loading ? <p className="empty">Loading responses...</p> : error ? <p className="error">{error}</p> : rows.length===0 ? <div className="empty">No responses yet. When someone completes the experience, their answers will appear here.</div> : <div className="response-list">{rows.map(row=><article className="response-card" key={row.id}><div className="response-top"><div><h2>{row.respondent_name}</h2><span className="date"><Clock3 size={13}/> {new Date(row.created_at).toLocaleString()}</span></div><span className="tag">COMPLETED</span></div><div className="answers">{Object.entries(row.answers).map(([key,val])=><div className="answer" key={key}><span>{key.replaceAll("_"," ")}</span><p>{val}</p></div>)}</div></article>)}</div>}
    </div>
  </main>;
}

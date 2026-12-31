"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import { chat, saveGoal, aiStatus } from "./actions";
type Msg = { role: "user" | "assistant"; content: string };
export default function Goals() {
  const [msgs, setMsgs] = useState<Msg[]>([]), [text, setText] = useState(""), [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<any>(null), [status, setStatus] = useState("Checking AI…");
  useEffect(() => { aiStatus().then(setStatus); }, []);
  const [period, setPeriod] = useState<"Daily" | "Weekly" | "Monthly" | null>(null), [time, setTime] = useState("08:00");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (msgs.length) end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, busy]);
  async function send(value = text) {
    if (!value.trim() || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: value }];
    setMsgs(next); setText(""); setBusy(true);
    const res = await chat(next).catch(() => ({ reply: "Something went wrong. Send that again.", pending: undefined }));
    setPending(res.pending ?? null); setPeriod(null); const reply = res.reply;
    setMsgs([...next, { role: "assistant", content: reply }]); setBusy(false);
  }
  async function pick() {
    if (!period || !time) return;
    const p = period;
    setBusy(true);
    const reply = await saveGoal(pending, p, time).catch(() => "Couldn’t save. Choose again.");
    setMsgs([...msgs, { role: "user", content: `${p}, remind me at ${time}` }, { role: "assistant", content: reply }]); setPending(null); setPeriod(null); setBusy(false);
  }
  return <div className={msgs.length ? "coach" : "coach empty"}>
    {!msgs.length && <h1><Sparkles size={28} /> What do you want to achieve?</h1>}
    <div className="thread" aria-live="polite">{msgs.map((m, i) => <div key={i} className={m.role}>{m.content}</div>)}{busy && <div className="assistant pulse">Planning…</div>}<div ref={end} /></div>
    <p className="status">{status}</p>
    {pending && !busy && !period && <div className="chips">{(["Daily", "Weekly", "Monthly"] as const).map((p) => <button key={p} onClick={() => setPeriod(p)}>{p}</button>)}</div>}
    {pending && !busy && period && <div className="chips"><label>When should I send your reminder? (IST)<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label><button onClick={pick}>Save goal</button></div>}
    <div className="composer">
      <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} placeholder="Tell me your goal or ask how to reach it" aria-label="Message" />
      <button onClick={() => send()} disabled={busy || !text.trim()} aria-label="Send"><ArrowUp size={18} /></button>
    </div>
    {!msgs.length && <div className="chips">{["Lose 20 kg this year", "Save 1 lakh in 10 months", "Read 24 books this year"].map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>}
  </div>;
}

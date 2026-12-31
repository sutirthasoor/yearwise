import Link from "next/link";
import { goalsFor, sql, today } from "@/lib/db";
import { me } from "@/lib/items";
import { fmt } from "@/lib/parse";
import { current } from "@/lib/period";
import { Bar } from "./ui";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ d?: string; m?: string }> }) {
  const q = await searchParams, t = today();
  const day = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(q.d ?? "") ? q.d! : t;
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(q.m ?? "") ? q.m! : day.slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const shift = (n: number) => new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
  const u = await me(), goals = await goalsFor(u);
  const logs = await sql`select l.goal_id,l.day::text,sum(l.amount)::float amount from logs l join goals g on g.id=l.goal_id where g.user_id=${u} group by 1,2`;
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, len = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const done = goals.filter((g) => g.done >= g.target).length;
  const pct = goals.length ? Math.round(goals.reduce((a, g) => a + g.pct, 0) / goals.length) : 0;
  return <>
    <h1>Dashboard</h1>
    <div className="grid stats">{[["Total goals", goals.length], ["Completed", done], ["Pending", goals.length - done], ["Year progress", `${pct}%`]].map(([k, v]) => <section key={k}><p className="sub">{k}</p><strong>{v}</strong></section>)}</div>
    <div className="wide">
      <section><div className="head"><Link href={`/?d=${day}&m=${shift(-1)}`} aria-label="Previous month">‹</Link><h2>{new Date(`${month}-01`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })}</h2><Link href={`/?d=${day}&m=${shift(1)}`} aria-label="Next month">›</Link></div>
        <div className="cal">{["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((w) => <b key={w}>{w}</b>)}{Array.from({ length: first }, (_, i) => <span key={"e" + i} />)}
          {Array.from({ length: len }, (_, i) => { const d = `${month}-${String(i + 1).padStart(2, "0")}`; const has = logs.some((l: any) => l.day === d);
            return <Link key={d} href={`/?d=${d}&m=${month}`} scroll={false} className={`${d === day ? "now" : ""} ${has ? "has" : ""}`}>{i + 1}</Link>; })}</div></section>
      <section><h2>{day === t ? "Today" : day}</h2><table><thead><tr><th>Goal</th><th>Logged</th><th>Daily pace</th><th>Status</th></tr></thead><tbody>
        {goals.map((g) => { const a = logs.find((l: any) => l.day === day && l.goal_id === g.id)?.amount ?? 0; const s = a >= g.daily ? "Met" : a > 0 ? "Partial" : day >= t ? "Pending" : "Missed";
          return <tr key={g.id}><td>{g.title}</td><td>{a} {g.unit}</td><td>{fmt(g.daily, g.unit)}</td><td><span className={`pill ${s}`}>{s}</span></td></tr>; })}
      </tbody></table></section>
    </div>
    <section><h2>Goals pipeline</h2><table><thead><tr><th>Goal</th><th>Category</th><th>Current target</th><th>Progress</th><th>Deadline</th></tr></thead><tbody>
      {goals.map((g) => { const c = current(g); return <tr key={g.id}><td>{g.title}</td><td>{g.area}</td><td>{c.mode}: {fmt(c.target, g.unit)}</td><td><Bar v={g.pct} />{g.pct}%</td><td>{g.deadline}</td></tr>; })}
    </tbody></table>{!goals.length && <Link href="/goals">Add your first goal</Link>}</section>
  </>;
}

import { goalsFor, sql, today } from "@/lib/db";
import { me } from "@/lib/items";
import { Bar } from "../ui";
export default async function Page() {
  const u = await me(), goals = await goalsFor(u);
  const rows = await sql`select l.day::text, count(*)::int n from logs l join goals g on g.id=l.goal_id where g.user_id=${u} group by l.day`;
  const week = Array.from({ length: 7 }, (_, i) => new Date(Date.parse(today()) - (6 - i) * 864e5).toISOString().slice(0, 10));
  const count = (d: string) => rows.find((r: any) => r.day === d)?.n ?? 0;
  const max = Math.max(1, ...week.map(count));
  const achieved = goals.filter((g) => g.done >= g.target).length, missed = goals.filter((g) => g.done < g.target && g.deadline < today()).length;
  return <><h1>Reports</h1>
    <div className="grid stats">{[["Achieved", achieved], ["Ongoing", goals.length - achieved - missed], ["Missed", missed], ["Active days this week", week.filter(count).length]].map(([k, v]) => <section key={k}>{k}<strong>{v}</strong></section>)}</div>
    <section><h2>Check-ins, last 7 days</h2><div className="chart">{week.map((d) => <div key={d}><span>{count(d)}</span><i style={{ height: `${(count(d) / max) * 100}px` }} />{d.slice(5)}</div>)}</div></section>
    <section><h2>Progress by category</h2>{[...new Set(goals.map((g) => g.area))].map((a) => { const list = goals.filter((g) => g.area === a), v = Math.round(list.reduce((s, g) => s + g.pct, 0) / list.length); return <div key={a}><p>{a}: {v}%</p><Bar v={v} /></div>; })}</section></>;
}

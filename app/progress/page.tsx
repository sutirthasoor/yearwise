import { goalsFor, sql } from "@/lib/db";
import { me } from "@/lib/items";
import { fmt } from "@/lib/parse";
import { logProgress } from "../actions";
import { Bar } from "../ui";
export default async function Page() {
  const u = await me(), goals = await goalsFor(u);
  const logs = await sql`select l.id,l.day::text,l.amount::float,l.note,g.title,g.unit from logs l join goals g on g.id=l.goal_id where g.user_id=${u} order by l.id desc limit 30`;
  return <><h1>Progress</h1><div className="grid">{goals.map((g) => <section key={g.id}><h3>{g.title}</h3><p>Today: {g.today} of {fmt(g.daily, g.unit)}</p><Bar v={g.pct} /><p>{g.done} of {g.target} {g.unit} ({g.pct}%)</p>
      <form action={logProgress} className="row"><input type="hidden" name="goal" value={g.id} /><input name="amount" type="number" step="any" placeholder={`Amount in ${g.unit}`} aria-label="Amount" required /><input name="note" placeholder="Note" aria-label="Note" /><button>Log</button></form></section>)}</div>
    {!goals.length && <p>Add a goal first.</p>}
    <section><h2>History</h2><ul>{logs.map((l: any) => <li key={l.id}>{l.day} · {l.title}: {l.amount} {l.unit} {l.note}</li>)}</ul></section></>;
}

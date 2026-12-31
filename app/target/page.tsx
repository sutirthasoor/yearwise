import { goalsFor } from "@/lib/db";
import { me } from "@/lib/items";
import { fmt } from "@/lib/parse";
import { planFor } from "@/lib/tips";
import { current } from "@/lib/period";
import { deleteGoal, setPeriod, logProgress } from "../actions";
import { Bar } from "../ui";
export default async function Page() {
  const goals = await goalsFor(await me());
  return <><h1>Targets</h1>{!goals.length && <p>No targets yet. Add a goal in Goals.</p>}
    <div className="grid">{goals.map((g) => { const c = current(g); return <section key={g.id}>
      <span className="tag">{g.area}</span><h3>{g.title}</h3>
      <p className="sub">{c.label}’s target</p><strong>{fmt(c.target, g.unit)}</strong><Bar v={c.target ? (c.done / c.target) * 100 : 100} /><p className="sub">Done: {c.done} {g.unit}</p>
      <form action={logProgress} className="row"><input type="hidden" name="goal" value={g.id} /><input name="amount" type="number" step="any" placeholder={g.unit} aria-label="Amount done" required /><button>Log</button></form>
      <details><summary>Plan and options</summary><ul>{planFor(g).map((p) => <li key={p}>{p}</li>)}</ul>
        <form action={setPeriod} className="row"><input type="hidden" name="goal" value={g.id} />{["Daily", "Weekly", "Monthly"].map((p) => <button key={p} name="period" value={p} className={c.mode === p ? "" : "ghost"}>{p}</button>)}</form>
        <form action={deleteGoal} className="row"><input type="hidden" name="goal" value={g.id} /><button className="ghost">Delete goal and history</button></form></details>
    </section>; })}</div></>;
}

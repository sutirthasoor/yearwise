import { saveItem, act } from "./actions";
import { streak } from "@/lib/items";
import { today } from "@/lib/db";

const label = (s: string) => (s[0].toUpperCase() + s.slice(1)).replace(/-/g, " ");
export const Bar = ({ v }: { v: number }) => <div className="bar"><i style={{ width: `${Math.min(100, v || 0)}%` }} /></div>;

function Fields({ def, v = {}, goals }: any) {
  return def.fields.map(({ name, type }: any) => {
    const p = { name, defaultValue: v[name] ?? (name === "date" && def.kind !== "vision" ? today() : "") };
    return <label key={name}>{label(name)}
      {type === "long" ? <textarea {...p} rows={2} />
        : type === "goal" ? <select {...p}><option value="">None</option>{goals.map((g: any) => <option key={g.id} value={g.id}>{g.title}</option>)}</select>
        : type.includes("|") ? <select {...p}>{type.split("|").map((o: string) => <option key={o}>{o}</option>)}</select>
        : <input {...p} type={type} step="any" required={name === "title"} />}
    </label>;
  });
}

export function Section({ def, rows, goals }: any) {
  return (
    <section><h2>{def.title}</h2>
      <details><summary>Add new</summary><form action={saveItem} className="row"><input type="hidden" name="kind" value={def.kind} /><Fields def={def} goals={goals} /><button>Save</button></form></details>
      {!rows.length && <p>Nothing here yet. Choose “Add new” to start.</p>}
      <div className="grid">{rows.map((r: any) => {
        const part = r.total ? (r.completed / r.total) * 100 : r.budget || r.target ? (r.saved / (r.budget || r.target)) * 100 : null;
        return <article key={r.id}>
          {r.image?.startsWith("https://") && <img src={r.image} alt={r.title} />}
          <h3>{r.done ? "✓ " : ""}{r.title || r.date}</h3>
          {def.fields.filter((f: any) => !["title", "image"].includes(f.name) && r[f.name]).map((f: any) => <p key={f.name}>{label(f.name)}: {f.type === "goal" ? goals.find((g: any) => String(g.id) === r.goal)?.title : r[f.name]}</p>)}
          {def.kind === "habit" ? <p>Streak: {streak(r.days)} days · {(r.days ?? []).length} check-ins</p> : part !== null && def.kind !== "habit" && <Bar v={part} />}
          <form action={act} className="row"><input type="hidden" name="id" value={r.id} />
            {["task", "habit", "milestone", "note"].includes(def.kind) && <button name="do" value="done">{def.kind === "habit" ? "Done today" : "Mark done"}</button>}
            <button name="do" value="delete" className="ghost">Delete</button></form>
          <details><summary>Edit</summary><form action={saveItem} className="row"><input type="hidden" name="kind" value={def.kind} /><input type="hidden" name="id" value={r.id} /><Fields def={def} v={r} goals={goals} /><button>Save changes</button></form></details>
        </article>;
      })}</div>
    </section>);
}

export function Month({ tasks }: { tasks: any[] }) {
  const t = today(), [y, m] = t.split("-").map(Number);
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, len = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return <section><h2>{new Date(t).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h2><div className="cal">
    {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <b key={d}>{d}</b>)}
    {Array.from({ length: first }, (_, i) => <span key={"e" + i} />)}
    {Array.from({ length: len }, (_, i) => { const d = `${t.slice(0, 8)}${String(i + 1).padStart(2, "0")}`, n = tasks.filter((x) => x.date === d).length;
      return <span key={d} className={d === t ? "now" : ""}>{i + 1}{n > 0 && <em>{n}</em>}</span>; })}
  </div></section>;
}

import { notFound } from "next/navigation";
import { MODULES } from "@/lib/modules";
import { items, me } from "@/lib/items";
import { goalsFor, today } from "@/lib/db";
import { Section, Month } from "../ui";

export default async function Page({ params, searchParams }: { params: Promise<{ m: string }>; searchParams: Promise<{ q?: string }> }) {
  const { m } = await params, q = ((await searchParams).q ?? "").toLowerCase();
  if (!MODULES[m] || m === "goals") notFound();
  const u = await me(), all = await items(u), goals = await goalsFor(u);
  const sum = (type: string) => all.filter((r) => r.type === type && r.date?.startsWith(today().slice(0, 7))).reduce((a, r) => a + Number(r.amount), 0);
  const tasks = all.filter((r) => r.kind === "task");
  return <>
    <h1>{m[0].toUpperCase() + m.slice(1)}</h1>
    {m === "finances" && <div className="grid">{["Income", "Expense", "Savings", "Investment", "Debt-payment"].map((t) => <section key={t}>{t} this month<strong>₹{sum(t).toLocaleString("en-IN")}</strong></section>)}</div>}
    {m === "planner" && <><p>Overdue: {tasks.filter((t) => !t.done && t.date < today()).map((t) => t.title).join(", ") || "none"}</p><Month tasks={tasks} /></>}
    {m === "notes" && <form className="row"><input name="q" defaultValue={q} placeholder="Search notes" aria-label="Search notes" /><button>Search</button></form>}
    {MODULES[m].map((def) => <Section key={def.kind} def={def} goals={goals} rows={all.filter((r) => r.kind === def.kind && JSON.stringify(r).toLowerCase().includes(q))} />)}
  </>;
}

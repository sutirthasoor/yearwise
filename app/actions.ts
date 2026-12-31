"use server";
import { parseGoal } from "@/lib/parse";
import { notify, guess } from "@/lib/notify";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { sql, init, today } from "@/lib/db";
import { MODULES } from "@/lib/modules";

async function uid() {
  const { userId } = await auth();
  if (!userId) throw new Error("Sign in first");
  await init();
  return userId;
}
export async function addGoal(f: FormData) {
  const u = await uid();
  const s = (k: string) => String(f.get(k) ?? "").trim().slice(0, 100);
  if (!s("title") || !(Number(s("target")) > 0) || !s("deadline")) return;
  await sql`insert into goals(user_id,title,area,target,unit,deadline,period,about) values(${u},${s("title")},${s("area") === "Auto" ? guess(s("title") + " " + s("unit")) : s("area")},${Number(s("target"))},${s("unit")},${s("deadline")},${s("period")},${s("about")})`;
  await notify(u, "am");
  revalidatePath("/", "layout");
}
export async function logProgress(f: FormData) {
  const u = await uid();
  const amount = Number(f.get("amount"));
  if (!Number.isFinite(amount) || !amount) return;
  await sql`insert into logs(goal_id,day,amount,note) select id,${today()},${amount},${String(f.get("note") ?? "").slice(0, 300)} from goals where id=${Number(f.get("goal"))} and user_id=${u}`;
  revalidatePath("/", "layout");
}
export async function deleteGoal(f: FormData) {
  const u = await uid();
  await sql`delete from goals where id=${Number(f.get("goal"))} and user_id=${u}`;
  revalidatePath("/", "layout");
}

export async function saveItem(f: FormData) {
  const u = await uid();
  const kind = String(f.get("kind")), id = Number(f.get("id"));
  const def = Object.values(MODULES).flat().find((x) => x.kind === kind);
  if (!def) return;
  const data = JSON.stringify(Object.fromEntries(def.fields.map((x) => [x.name, String(f.get(x.name) ?? "").slice(0, 3000)])));
  if (id) await sql`update items set data=data||${data}::jsonb where id=${id} and user_id=${u}`;
  else await sql`insert into items(user_id,kind,data) values(${u},${kind},${data}::jsonb)`;
  revalidatePath("/", "layout");
}
export async function act(f: FormData) {
  const u = await uid();
  const id = Number(f.get("id"));
  const [row] = await sql`select kind,data from items where id=${id} and user_id=${u}`;
  if (!row) return;
  if (f.get("do") === "delete") await sql`delete from items where id=${id}`;
  else {
    const d = row.data, t = today();
    if (row.kind === "habit") d.days = [...new Set([...(d.days ?? []), t])];
    else if (row.kind === "task" && d.repeat !== "None" && d.date) {
      const n = new Date(d.date);
      if (d.repeat === "Monthly") n.setUTCMonth(n.getUTCMonth() + 1); else n.setUTCDate(n.getUTCDate() + (d.repeat === "Weekly" ? 7 : 1));
      d.date = n.toISOString().slice(0, 10);
    } else d.done = d.done ? "" : t;
    await sql`update items set data=${JSON.stringify(d)}::jsonb where id=${id}`;
  }
  revalidatePath("/", "layout");
}
export async function sendNow() { await notify(await uid(), "am"); }
export async function quickGoal(f: FormData) {
  const u = await uid();
  const g = parseGoal(String(f.get("text") ?? ""), today());
  if (!g) return;
  await sql`insert into goals(user_id,title,area,target,unit,deadline,period,about) values(${u},${g.title},${guess(g.title)},${g.target},${g.unit},${g.deadline},'Yearly','')`;
  await notify(u, "am");
  revalidatePath("/", "layout");
}
export async function setPeriod(f: FormData) {
  const u = await uid(), p = String(f.get("period"));
  if (["Daily", "Weekly", "Monthly"].includes(p)) await sql`update goals set period=${p} where id=${Number(f.get("goal"))} and user_id=${u}`;
  revalidatePath("/", "layout");
}

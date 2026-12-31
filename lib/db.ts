import { neon } from "@neondatabase/serverless";
export const sql = neon(process.env.DATABASE_URL!);
let ready: Promise<unknown> | undefined;
export const init = () => (ready ??= (async () => {
  await sql`create table if not exists goals(id serial primary key,user_id text not null,title text not null,area text not null,target numeric not null check(target>0),unit text not null,deadline date not null)`;
  await sql`create table if not exists logs(id serial primary key,goal_id int not null references goals on delete cascade,day date not null,amount numeric not null,note text)`;
  await sql`create table if not exists subs(endpoint text primary key,user_id text not null,sub jsonb not null)`;
  await sql`alter table goals add column if not exists period text, add column if not exists about text`;
  await sql`alter table goals add column if not exists remind_at text not null default '08:00', add column if not exists reminded date`;
  await sql`create table if not exists items(id serial primary key,user_id text not null,kind text not null,data jsonb not null)`;
})());
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export async function goalsFor(user: string) {
  await init();
  const rows = await sql`select g.id,g.title,g.area,g.unit,g.target::float,g.deadline::text,g.period,g.about,
    coalesce(sum(l.amount),0)::float done, coalesce(sum(l.amount) filter(where l.day=${today()}),0)::float today,
    coalesce(sum(l.amount) filter(where l.day>=date_trunc('week',${today()}::date)),0)::float wk,
    coalesce(sum(l.amount) filter(where l.day>=date_trunc('month',${today()}::date)),0)::float mo
    from goals g left join logs l on l.goal_id=g.id where g.user_id=${user} group by g.id order by g.id`;
  return rows.map((g: any) => {
    const days = Math.max(1, Math.round((Date.parse(g.deadline) - Date.parse(today())) / 864e5) + 1);
    const rate = Math.max(0, g.target - (g.done - g.today)) / days;
    const part = (n: number) => Math.ceil(Math.min(rate * n, Math.max(0, g.target - (g.done - g.today))) * 1000 - 1e-6) / 1000;
    const milestones = [25, 50, 75, 100].map((p) => { const gap = g.target * p / 100 - g.done;
      return { p, hit: gap <= 0, date: new Date(Date.parse(today()) + Math.ceil(gap / (rate || 1)) * 864e5).toISOString().slice(0, 10) }; });
    return { ...g, daily: part(1), weekly: part(7), monthly: part(30), milestones, pct: Math.max(0, Math.min(100, Math.round(g.done / g.target * 100))) };
  });
}

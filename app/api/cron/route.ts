import { sql, init, today } from "@/lib/db";
import { notify } from "@/lib/notify";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response(null, { status: 401 });
  await init();
  let sent = 0;
  if (new URL(req.url).searchParams.get("t") === "pm") {
    for (const u of await sql`select distinct user_id from subs`) sent += await notify(u.user_id, "pm");
    return Response.json({ sent });
  }
  const t = today(), now = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" }).slice(0, 5);
  const due = await sql`update goals set reminded=${t} where remind_at<=${now} and reminded is distinct from ${t}::date
    and (coalesce(period,'') not in ('Weekly','Monthly') or (period='Weekly' and extract(isodow from ${t}::date)=1) or (period='Monthly' and extract(day from ${t}::date)=1))
    returning id,user_id`;
  for (const u of new Set(due.map((g) => g.user_id))) sent += await notify(u, "am", due.filter((g) => g.user_id === u).map((g) => g.id));
  return Response.json({ sent });
}

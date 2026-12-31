import webpush from "web-push";
import { fmt } from "./parse";
import { sql, goalsFor } from "./db";

const WORDS: [string, RegExp][] = [["Health", /run|walk|gym|weight|kg|km|water|sleep|yoga|workout|meditat/i], ["Finances", /save|saving|money|invest|debt|₹|rs\b|rupee|income/i],
  ["Learning", /read|book|course|learn|study|chapter|certif/i], ["Career", /client|job|project|career|business|sale|revenue/i], ["Travel", /travel|trip|visit|countr/i], ["Relationships", /family|friend|call|parent/i]];
export const guess = (text: string) => WORDS.find(([, r]) => r.test(text))?.[0] ?? "Personal";

export async function notify(user: string, t: "am" | "pm", ids?: number[]) {
  try {
    const goals = (await goalsFor(user)).filter((g) => g.done < g.target && (!ids || ids.includes(g.id)));
    if (!goals.length) return 0;
    webpush.setVapidDetails(process.env.VAPID_SUBJECT!, process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
    const am = t === "am";
    const body = goals.slice(0, 5).map((g) => am ? `${g.area} · ${g.title}: ${fmt(g.daily, g.unit)}` : `${g.title}: ${g.today}/${g.daily} ${g.unit} today, ${g.pct}% overall`).join("\n");
    let sent = 0;
    for (const s of await sql`select * from subs where user_id=${user}`) {
      try { await webpush.sendNotification(s.sub, JSON.stringify({ title: am ? "Today’s targets" : "Log today’s progress", body, url: am ? "/" : "/progress" })); sent++; }
      catch (e: any) { if (e.statusCode === 404 || e.statusCode === 410) await sql`delete from subs where endpoint=${s.endpoint}`; }
    }
    return sent;
  } catch (e) { console.error(e); return 0; }
}

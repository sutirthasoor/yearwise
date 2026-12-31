"use server";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { sql, init, today } from "@/lib/db";
import { parseGoal, fmt } from "@/lib/parse";
import { guess, notify } from "@/lib/notify";
import { tips } from "@/lib/tips";

type Msg = { role: "user" | "assistant"; content: string };
const AREAS = ["Health", "Career", "Finances", "Relationships", "Learning", "Travel", "Personal"];

async function askAI(history: Msg[]) {
  if (!process.env.GROQ_API_KEY) return null;
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || "openai/gpt-oss-20b", reasoning_effort: "low", response_format: { type: "json_object" },
        messages: [{ role: "system", content: `You are a friendly goal coach. Today is ${today()}. Reply only with JSON {"reply": string, "goal": null or {"title": string, "area": one of ${AREAS.join("|")}, "target": number, "unit": string, "deadline": "YYYY-MM-DD", "plan": array of 4 short daily actions}}. The plan says how to hit the daily target: for fitness name specific exercises with duration and balanced Indian-friendly meals; no crash diets or supplements. Also answer follow-up how-to questions in reply with goal null. Set goal once you know a measurable target; otherwise ask one short question. "This year" in late December means next year. Use kg for weight. Never create an unsafe goal (such as losing more than 1 kg a week); suggest a safer pace and a doctor. Do not calculate daily amounts, the app does.` }, ...history] }),
    });
    if (!r.ok) { console.error("Groq", r.status, await r.text()); return null; }
    return JSON.parse((await r.json()).choices[0].message.content);
  } catch (e) { console.error(e); return null; }
}

export async function chat(input: Msg[]): Promise<{ reply: string; pending?: any }> {
  const { userId } = await auth();
  if (!userId) return { reply: "Please sign in again." };
  const history = input.slice(-10).map((m) => ({ role: m.role === "assistant" ? "assistant" as const : "user" as const, content: String(m.content).slice(0, 500) }));
  let ai = await askAI(history);
  if (!ai) {
    const g = parseGoal(history.at(-1)?.content ?? "", today());
    ai = g ? { reply: "Done (basic mode, AI unavailable).", goal: { ...g, area: guess(g.title) } } : { reply: "AI is unavailable. Include a number, such as “Read 24 books this year”." };
  }
  const g = ai.goal;
  const bad = check(g);
  if (bad !== null) return { reply: bad || String(ai.reply ?? "Tell me your goal with a number.") };
  return { reply: "Got it. How do you want to track this: daily, weekly or monthly?", pending: g };
}

// null = valid goal; "" = not a goal yet; text = refused
function check(g: any): string | null {
  if (!g || !(Number(g.target) > 0) || !g.title || !/^\d{4}-\d\d-\d\d$/.test(g.deadline) || g.deadline < today()) return "";
  const days = (Date.parse(g.deadline) - Date.parse(today())) / 864e5 + 1;
  if (g.unit === "kg" && /los|reduc|cut|drop/i.test(g.title) && (Number(g.target) / days) * 7 > 1) return "That pace is faster than 1 kg a week, so I haven’t added it. Try a longer deadline or a smaller target, and check with a doctor.";
  return null;
}

export async function saveGoal(g: any, period: "Daily" | "Weekly" | "Monthly", time: string): Promise<string> {
  const { userId } = await auth();
  if (!userId || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || check(g) !== null || !["Daily", "Weekly", "Monthly"].includes(period)) return "I couldn’t save that. Send your goal again.";
  const area = AREAS.includes(g.area) ? g.area : "Personal", unit = String(g.unit).slice(0, 30);
  const plan: string[] = Array.isArray(g.plan) && g.plan.length ? g.plan.slice(0, 5).map((x: unknown) => String(x).slice(0, 200)) : tips(area, g.title);
  await init();
  await sql`insert into goals(user_id,title,area,target,unit,deadline,period,about,remind_at,reminded) values(${userId},${String(g.title).slice(0, 100)},${area},${Number(g.target)},${unit},${g.deadline},${period},${plan.join("\n")},${time},${time <= new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" }).slice(0, 5) ? today() : null})`;
  await notify(userId, "am");
  revalidatePath("/", "layout");
  const days = (Date.parse(g.deadline) - Date.parse(today())) / 864e5 + 1;
  const n = { Daily: 1, Weekly: 7, Monthly: 30 }[period];
  const when = { Daily: "every day", Weekly: "every Monday", Monthly: "on the 1st of each month" }[period];
  return `Saved. I’ll remind you ${when} at ${time} IST. Your ${period.toLowerCase()} target is ${fmt(Math.ceil(Math.min((g.target / days) * n, g.target) * 1000 - 1e-6) / 1000, unit)}.\n\nHow to get there:\n${plan.map((p) => `• ${p}`).join("\n")}`;
}

export async function aiStatus(): Promise<string> {
  if (!process.env.GROQ_API_KEY) return "AI off: no GROQ_API_KEY, using basic mode";
  try {
    const r = await fetch("https://api.groq.com/openai/v1/models", { headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` }, cache: "no-store" });
    return r.ok ? "Groq connected" : `Groq error ${r.status}: check your key`;
  } catch { return "Can’t reach Groq"; }
}

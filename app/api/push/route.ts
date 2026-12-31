import { auth } from "@clerk/nextjs/server";
import { sql, init } from "@/lib/db";
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return new Response(null, { status: 401 });
  const sub = await req.json();
  if (!sub?.endpoint?.startsWith("https://")) return new Response(null, { status: 400 });
  await init();
  await sql`insert into subs values(${sub.endpoint},${userId},${JSON.stringify(sub)}) on conflict(endpoint) do update set user_id=excluded.user_id,sub=excluded.sub`;
  return Response.json({ ok: true });
}

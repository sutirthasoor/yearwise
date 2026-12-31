import { auth } from "@clerk/nextjs/server";
import { sql, init, today } from "./db";
export const me = async () => (await auth()).userId ?? "";
export async function items(user: string): Promise<any[]> {
  await init();
  return (await sql`select id,kind,data from items where user_id=${user} order by id desc`).map((r: any) => ({ ...r.data, id: r.id, kind: r.kind }));
}
export function streak(days: string[] = []) {
  const d = new Date(today());
  const has = () => days.includes(d.toISOString().slice(0, 10));
  if (!has()) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while (has()) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}

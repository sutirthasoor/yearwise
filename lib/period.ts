export function current(g: any) {
  if (g.period === "Weekly") return { label: "This week", target: g.weekly, done: g.wk, mode: "Weekly" };
  if (g.period === "Monthly") return { label: "This month", target: g.monthly, done: g.mo, mode: "Monthly" };
  return { label: "Today", target: g.daily, done: g.today, mode: "Daily" };
}

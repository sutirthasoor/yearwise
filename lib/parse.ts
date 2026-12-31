const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
export const fmt = (v: number, unit: string) => unit === "kg" && v < 1 ? `${Math.round(v * 1000)} g` : `${v} ${unit}`;

export function parseGoal(text: string, today: string) {
  let rest = text.toLowerCase().replace(/(\d),(?=\d)/g, "$1");
  const now = new Date(today);
  let year = now.getUTCFullYear();
  if (now.getUTCMonth() === 11 && now.getUTCDate() > 17) year++; // late December means next year
  let end = new Date(Date.UTC(year, 11, 31));
  const span = rest.match(/\b(?:in|within)\s+(\d+)\s*(day|week|month)s?\b/);
  const by = rest.match(/\b(?:by|before|till|until)\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/);
  if (span) {
    const n = Number(span[1]);
    end = new Date(now);
    if (span[2] === "month") end.setUTCMonth(end.getUTCMonth() + n); else end.setUTCDate(end.getUTCDate() + n * (span[2] === "week" ? 7 : 1));
  } else if (by) end = new Date(Date.UTC(year, MONTHS.indexOf(by[1]) + 1, 0));
  rest = rest.replace(span?.[0] ?? by?.[0] ?? "", "").replace(/\b(in|by)?\s*20\d\d\b(?!\s*(rs|rupee|₹|km|steps))/, "");
  const m = rest.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|crore|k\b)?\s*([a-z]+)?/);
  if (!m) return null;
  const mult = ({ lakh: 1e5, lac: 1e5, crore: 1e7, k: 1e3 } as Record<string, number>)[m[2] ?? ""] ?? 1;
  let unit = m[3] ?? "times";
  if (/₹|\brs\b|rupee|\bsave\b|money/.test(rest)) unit = "₹";
  else if (/^(kgs?|kilos?|kilograms?)$/.test(unit)) unit = "kg";
  const target = Number(m[1]) * mult;
  return target > 0 ? { title: text.trim().slice(0, 100), target, unit, deadline: end.toISOString().slice(0, 10) } : null;
}

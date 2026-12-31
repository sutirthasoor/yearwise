export function tips(area: string, title: string): string[] {
  if (/weight|fat|slim/i.test(title)) return ["Walk briskly for 30–45 minutes", "Do strength training 2–3 days a week", "Fill half your plate with vegetables and include protein (dal, eggs, paneer, fish or chicken)", "Swap sugary drinks for water and sleep 7–8 hours", "Check with a doctor before a big change"];
  const map: Record<string, string[]> = {
    Health: ["Pick a fixed time each day", "Start easy and add a little each week", "Keep one or two rest days"],
    Finances: ["Move the daily or weekly amount to savings automatically", "Note every expense in the evening", "Cut one non-essential cost this week"],
    Learning: ["Block 30 focused minutes, phone away", "Read or practise before checking social media", "Write three lines on what you learned"],
    Career: ["Do the hardest task first", "Contact one person or send one proposal", "Review results every Friday"],
  };
  return map[area] ?? ["Choose a fixed time for it", "Make the first step take two minutes", "Log it the same day"];
}
export const planFor = (g: { about?: string; area: string; title: string }) => g.about?.trim() ? g.about.split("\n") : tips(g.area, g.title);

// field syntax: name[:type] ; type = date|number|url|long|goal|opt|opt...
const s = (kind: string, title: string, fields: string) => ({ kind, title, fields: fields.split(" ").map((f) => { const [name, type = "text"] = f.split(":"); return { name, type }; }) });
const AREA = "category:Health|Career|Finances|Relationships|Learning|Travel|Personal";
export const MODULES: Record<string, ReturnType<typeof s>[]> = {
  vision: [s("vision", "Vision board", `title ${AREA} image:url quote:long milestone date:date`)],
  planner: [s("task", "Tasks and activities", "title date:date priority:High|Medium|Low repeat:None|Daily|Weekly|Monthly goal:goal")],
  habits: [s("habit", "Habits", "title frequency:Daily|Weekly|Monthly target:number")],
  finances: [s("money", "Transactions", "title type:Income|Expense|Savings|Investment|Debt-payment amount:number date:date"), s("fin", "Budgets and money goals", "title type:Monthly-budget|Savings-goal|Debt-goal target:number saved:number")],
  wellness: [s("wellness", "Daily wellness log", "date:date title exercise-minutes:number sleep-hours:number water-glasses:number meditation-minutes:number nutrition:long")],
  journal: [s("journal", "Journal", "date:date title entry:long gratitude:long achievements:long challenges:long")],
  travel: [s("travel", "Trips and wishlist", "title status:Wishlist|Planned|Visited date:date budget:number saved:number itinerary:long")],
  learning: [s("learning", "Courses, books and skills", "title type:Course|Book|Certification|Skill completed:number total:number daily-study-minutes:number date:date")],
  notes: [s("note", "Notes and checklists", "title category tags text:long goal:goal")],
  goals: [s("milestone", "Milestones", "title goal:goal date:date")],
};
export const NAV = ["goals", "target", "progress", "reports", "settings"];

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Bot, Target, TrendingUp, BarChart3, Settings, Menu } from "lucide-react";
const ICONS = [LayoutDashboard, Bot, Target, TrendingUp, BarChart3, Settings];
export default function Nav({ pages }: { pages: string[] }) {
  const path = usePathname(), [open, setOpen] = useState(false);
  return <>
    <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu size={20} /></button>
    <aside className={open ? "open" : ""}><b><img src="/logo.png" alt="" className="logo" />Yearwise <span>2027</span></b>
      {["", ...pages].map((p, i) => { const I = ICONS[i]; return <Link key={p} href={"/" + p} onClick={() => setOpen(false)} className={path === "/" + p ? "on" : ""}><I size={18} />{p ? p[0].toUpperCase() + p.slice(1) : "Dashboard"}</Link>; })}
    </aside></>;
}

"use client";
import { useEffect, useState } from "react";
import { Bell, BellRing } from "lucide-react";

export default function Push() {
  const [msg, setMsg] = useState(""), [on, setOn] = useState(false);
  useEffect(() => { navigator.serviceWorker?.register("/sw.js"); }, []);

  async function enable() {
    try {
      if ((await Notification.requestPermission()) !== "granted") return setMsg("Notifications are blocked in browser settings");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY! });
      const r = await fetch("/api/push", { method: "POST", body: JSON.stringify(sub) });
      setOn(r.ok);
      setMsg(r.ok ? "Reminders are on" : "Couldn’t save. Try again");
    } catch { setMsg("On iPhone, add to Home Screen first"); }
  }

  return <span className="push">
    <button type="button" className={on ? "bell on" : "bell"} onClick={enable} aria-label="Turn on reminders" title={msg || "Turn on reminders"}>
      {on ? <BellRing size={18} /> : <Bell size={18} />}
    </button>
    <small role="status">{msg}</small>
  </span>;
}
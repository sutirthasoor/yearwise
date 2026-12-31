"use client";
import { useEffect, useState } from "react";
export default function Push() {
  const [msg, setMsg] = useState("Turn on reminders");
  useEffect(() => { navigator.serviceWorker?.register("/sw.js"); }, []);
  async function on() {
    try {
      if ((await Notification.requestPermission()) !== "granted") return setMsg("Notifications are blocked in browser settings");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY! });
      const r = await fetch("/api/push", { method: "POST", body: JSON.stringify(sub) });
      setMsg(r.ok ? "Reminders are on" : "Couldn’t save. Try again");
    } catch { setMsg("On iPhone, add to Home Screen first"); }
  }
  return <button onClick={on}>{msg}</button>;
}

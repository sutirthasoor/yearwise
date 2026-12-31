import { UserProfile } from "@clerk/nextjs";
import { sendNow } from "../actions";
import Push from "../push";
export default function Settings() {
  return <><h1>Settings</h1>
    <section><h2>Notifications</h2><p>Morning targets arrive at 8:00 AM and the progress reminder at 9:00 PM (IST).</p><div className="row"><Push /><form action={sendNow}><button className="ghost">Send today’s targets now</button></form></div></section>
    <section><h2>Account, privacy and security</h2><UserProfile routing="hash" /></section></>;
}

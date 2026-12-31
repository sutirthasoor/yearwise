import { ClerkProvider, SignInButton, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { NAV } from "@/lib/modules";
import Push from "./push";
import Nav from "./nav";
import "./globals.css";
export const metadata = { title: "Yearwise 2027", appleWebApp: { capable: true }, icons: { apple: "/192.png" } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  return <html lang="en"><body><ClerkProvider>
    {userId ? <><Nav pages={NAV} /><div className="content"><header><span>Plan it. Do it. Log it.</span><Push /><UserButton /></header><main>{children}</main></div></>
      : <main className="hero"><h1>Yearwise 2027</h1><p>Set your targets. Get them each morning. Record them each night.</p><SignInButton mode="modal"><button>Sign in to start</button></SignInButton></main>}
  </ClerkProvider></body></html>;
}

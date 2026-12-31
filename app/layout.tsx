import { ClerkProvider, SignIn, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { NAV } from "@/lib/modules";
import Push from "./push";
import Nav from "./nav";
import "./globals.css";
import { Poppins } from "next/font/google";
import Script from "next/script";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });
export const metadata = { title: "Yearwise 2027", appleWebApp: { capable: true }, icons: { icon: "/logo.png", apple: "/192.png" } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  return (
    <html lang="en">
      <body className={poppins.variable}>
        <ClerkProvider>
          {userId ? (
            <>
              <Nav pages={NAV} />
              <div className="content">
                <header><Push /><UserButton /></header>
                <main>{children}</main>
              </div>
            </>
          ) : (
            <main className="auth">
              <section className="auth-brand">
                <b><img src="/logo.png" alt="" className="logo" />Yearwise</b>
                <div>
                  <h1>Turn one big goal into today’s small step.</h1>
                  <ul>
                    <li>Daily, weekly or monthly targets</li>
                    <li>Reminders at the time you choose</li>
                    <li>A calendar of your progress</li>
                  </ul>
                </div>
                <small>Plan it. Do it. Log it.</small>
              </section>
              <div className="auth-form">
                <SignIn routing="hash" withSignUp />
              </div>
            </main>
          )}
        </ClerkProvider>

        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window,document,"clarity","script","101n0h4olo6");`}
        </Script>
      </body>
    </html>
  );
}
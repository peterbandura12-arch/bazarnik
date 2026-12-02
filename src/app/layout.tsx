import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { HeaderScroll } from "@/components/layout/HeaderScroll";
import { Footer } from "@/components/layout/Footer";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { ChatWidget } from "@/components/ai/ChatWidget";
import { ChatProvider } from "@/components/ai/ChatProvider";
import { SyncRefresher } from "@/components/sync/SyncRefresher";
import { isAiEnabled } from "@/lib/ai";
import { getCurrentProfile, isSupabaseConfigured } from "@/lib/supabase/server";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Bazárnik – inzeráty a ponuky z celého Slovenska",
    template: "%s | Bazárnik",
  },
  description:
    "Bazárnik je moderná slovenská inzertná platforma. Pridajte vlastný inzerát zdarma a prehliadajte ponuky z viacerých zdrojov na jednom mieste.",
  openGraph: {
    type: "website",
    locale: "sk_SK",
    siteName: "Bazárnik",
    title: "Bazárnik – inzeráty a ponuky z celého Slovenska",
    description:
      "Moderná slovenská inzertná platforma. Vlastné inzeráty aj externé ponuky na jednom mieste.",
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  let isLoggedIn = false;
  if (isSupabaseConfigured()) {
    try {
      const profile = await getCurrentProfile();
      isLoggedIn = Boolean(profile);
    } catch {
      isLoggedIn = false;
    }
  }

  return (
    <html lang="sk">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        {/* Globálna ambientná fialová žiara — výrazná, rovnaká atmosféra ako hero na úvode.
            Veľkosti sú vo viewport jednotkách (.ambient-glow v globals.css) + menej intenzívny
            variant pre mobil, nech je pozadie na telefóne rovnaké ako na PC.
            Statický radial-gradient (žiadny blur filter, žiadna animácia) = nulová výkonnostná záťaž. */}
        <div aria-hidden className="ambient-glow pointer-events-none fixed inset-0 z-0" />
        <ChatProvider>
          <SyncRefresher />
          <DemoBanner visible={!isSupabaseConfigured()} />
          <HeaderScroll>
            <Header />
          </HeaderScroll>
          <main className="relative z-10 flex-1">{children}</main>
          <Footer />
          <ChatWidget enabled={isAiEnabled()} isLoggedIn={isLoggedIn} />
        </ChatProvider>
      </body>
    </html>
  );
}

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
            Statický radial-gradient (žiadny blur filter, žiadna animácia) = nulová výkonnostná záťaž.
            Obsah je nad ňou cez relative z-10, takže žiara nikdy neprekrýva karty ani text. */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              "radial-gradient(70rem 40rem at 50% -12rem, rgb(124 108 255 / 0.36), transparent 62%)," +
              "radial-gradient(54rem 32rem at 94% 24%, rgb(168 85 247 / 0.20), transparent 62%)," +
              "radial-gradient(54rem 32rem at 2% 60%, rgb(217 70 239 / 0.17), transparent 62%)," +
              "radial-gradient(80rem 44rem at 50% 116%, rgb(147 51 234 / 0.30), transparent 66%)," +
              "radial-gradient(56rem 30rem at 50% 108%, rgb(217 70 239 / 0.16), transparent 62%)",
          }}
        />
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

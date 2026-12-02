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
        {/* Globálna ambientná fialová žiara — rovnaká atmosféra na každej stránke.
            Statický radial-gradient (žiadny blur filter, žiadna animácia) = nulová výkonnostná záťaž. */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background:
              "radial-gradient(56rem 30rem at 50% -6rem, rgb(124 108 255 / 0.16), transparent 62%)," +
              "radial-gradient(44rem 28rem at 88% 30%, rgb(168 85 247 / 0.10), transparent 62%)," +
              "radial-gradient(48rem 30rem at 8% 78%, rgb(217 70 239 / 0.08), transparent 62%)",
          }}
        />
        <ChatProvider>
          <SyncRefresher />
          <DemoBanner visible={!isSupabaseConfigured()} />
          <HeaderScroll>
            <Header />
          </HeaderScroll>
          <main className="flex-1">{children}</main>
          <Footer />
          <ChatWidget enabled={isAiEnabled()} isLoggedIn={isLoggedIn} />
        </ChatProvider>
      </body>
    </html>
  );
}

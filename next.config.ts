import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      // Fotky externých inzerátov (Bazoš, Bazar.sk / United Classifieds)
      { protocol: "https", hostname: "**.bazos.sk" },
      { protocol: "https", hostname: "**.unitedclassifieds.sk" },
      { protocol: "https", hostname: "**.bazar.sk" },
      { protocol: "https", hostname: "bazos.sk" },
      { protocol: "https", hostname: "bazar.sk" },
      { protocol: "https", hostname: "**.autosearch.sk" },
      { protocol: "https", hostname: "autosearch.sk" },
      { protocol: "https", hostname: "**.zoznamrealit.sk" },
      { protocol: "https", hostname: "zoznamrealit.sk" },
      { protocol: "https", hostname: "**.areality.sk" },
      { protocol: "https", hostname: "areality.sk" },
      { protocol: "https", hostname: "**.bazox.sk" },
      { protocol: "https", hostname: "bazox.sk" },
    ],
    // Menšie súbory (WebP) = rýchlejšie načítanie stránky.
    formats: ["image/webp"],
  },
  compress: true,
  experimental: {
    // Klient-router cache: navigácia SPÄŤ na dynamickej stránke (inzeráty, detail)
    // používa poslednú vykreslenú verziu až 30 s – preklikávanie je okamžité.
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
};

export default nextConfig;

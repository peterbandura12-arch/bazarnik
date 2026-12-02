import Link from "next/link";
import { ArrowRight, ShieldCheck, Zap, SearchCheck, Plus, Layers, Globe } from "lucide-react";
import { SearchBar } from "@/components/layout/SearchBar";
import { ListingCard } from "@/components/listings/ListingCard";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { OpenChatButton } from "@/components/ui/OpenChatButton";
import { TiltCard } from "@/components/motion/TiltCard";
import { AiOrb } from "@/components/motion/AiOrb";
import { GlowCard } from "@/components/motion/GlowCard";
import { CategoryIcon } from "@/components/CategoryIcon";
import { CATEGORY_TREE, EXTERNAL_SOURCES } from "@/lib/categories";
import { getCategoryCounts, getPopularListings, getLatestListings } from "@/lib/listings";
import { getCurrentProfile, isSupabaseConfigured } from "@/lib/supabase/server";

const POPULAR_SEARCHES = [
  "iPhone 13",
  "PlayStation 5",
  "Škoda Octavia",
  "MacBook Air M1",
  "Horský bicykel",
];

function formatCount(count: number): string {
  return count.toLocaleString("sk-SK");
}

function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group hidden shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-ink-600 backdrop-blur transition-all duration-200 hover:border-brand-400/40 hover:text-brand-700 sm:flex"
        >
          {linkLabel ?? "Zobraziť všetko"}
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

const TRUST_ITEMS = [
  {
    icon: SearchCheck,
    title: "Všetko na jednom mieste",
    text: "Prehľadávame Bazoš, Bazar.sk, Vinted aj autobazáre naraz. Bez prepínania medzi portálmi.",
  },
  {
    icon: Zap,
    title: "Aktuálne ponuky",
    text: "Inzeráty sa synchronizujú niekoľkokrát denne, takže vidíš vždy čerstvé ponuky a ceny.",
  },
  {
    icon: ShieldCheck,
    title: "Zadarmo a bez registrácie",
    text: "Hľadaj a porovnávaj zdarma. Vlastný inzerát pridáš za pár sekúnd.",
  },
];

export default async function HomePage() {
  const profile = isSupabaseConfigured() ? await getCurrentProfile() : null;
  const isLoggedIn = Boolean(profile);

  const [popular, latest, categoryCounts] = await Promise.all([
    getPopularListings(8),
    getLatestListings(4),
    getCategoryCounts(),
  ]);

  const totalListings = Object.values(categoryCounts).reduce((a, b) => a + b, 0);
  const stats = [
    { icon: Layers, value: totalListings > 0 ? formatCount(totalListings) : "12+", label: "inzerátov na jednom mieste" },
    { icon: Globe, value: String(EXTERNAL_SOURCES.length), label: "prehľadávaných zdrojov" },
    { icon: SearchCheck, value: String(CATEGORY_TREE.length), label: "kategórií na výber" },
  ];

  return (
    <div className="pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="animate-float-slow absolute -left-24 top-0 h-[28rem] w-[28rem] rounded-full bg-brand-500/20 blur-[130px]" />
          <div
            className="animate-float-slow absolute -right-16 top-32 h-96 w-96 rounded-full bg-accent-500/15 blur-[130px]"
            style={{ animationDelay: "-4.5s" }}
          />
          <div
            className="animate-float-slow absolute left-1/3 -top-24 h-80 w-80 rounded-full bg-brand-400/15 blur-[140px]"
            style={{ animationDelay: "-2.5s" }}
          />
          {/* Jemna mriezka */}
          <div
            className="absolute inset-0 opacity-[0.15]"
            style={{
              backgroundImage:
                "linear-gradient(rgb(255 255 255 / 0.04) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.04) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)",
            }}
          />
        </div>
        <div className="container-page relative py-20 text-center sm:py-28">
          <div className="animate-fade-up mx-auto mb-7 inline-flex">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-4 py-1.5 text-xs font-medium text-brand-700 shadow-glow-brand backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
              </span>
              Bazoš · Bazar.sk · Vinted · jedno hľadanie
            </span>
          </div>
          <h1
            className="animate-fade-up mx-auto max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight text-ink-900 sm:text-7xl"
            style={{ animationDelay: "0.05s" }}
          >
            Objav svet{" "}
            <span className="text-gradient animate-gradient-x">
              nekonečných možností.
            </span>
          </h1>
          <p
            className="animate-fade-up mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-500 sm:text-lg"
            style={{ animationDelay: "0.15s" }}
          >
            Miesto, kde nájdeš presne to, čo hľadáš. Prehľadáme Bazoš, Bazar.sk, Vinted
            aj autobazáre naraz a porovnáme ceny za teba.
          </p>
          <div
            className="animate-fade-up mx-auto mt-10 max-w-2xl rounded-2xl bg-ink-100/70 p-2 ring-1 ring-white/10 shadow-2xl shadow-black/50 backdrop-blur"
            style={{ animationDelay: "0.25s" }}
          >
            <SearchBar />
          </div>
          <div
            className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-2"
            style={{ animationDelay: "0.35s" }}
          >
            <span className="text-xs font-medium text-ink-400">Populárne:</span>
            {POPULAR_SEARCHES.map((term) => (
              <Link
                key={term}
                href={"/inzeraty?q=" + encodeURIComponent(term)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-ink-500 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400/40 hover:bg-brand-500/10 hover:text-brand-700"
              >
                {term}
              </Link>
            ))}
          </div>

          {/* Statistiky */}
          <div
            className="animate-fade-up mx-auto mt-14 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3"
            style={{ animationDelay: "0.45s" }}
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-center gap-3 rounded-2xl bg-ink-100/50 px-5 py-4 ring-1 ring-white/5 backdrop-blur"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 ring-1 ring-brand-400/20">
                  <stat.icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-left">
                  <span className="block font-display text-lg font-bold leading-tight text-ink-900">{stat.value}</span>
                  <span className="block text-xs text-ink-500">{stat.label}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kategórie */}
      <section className="container-page pt-16">
        <Reveal>
          <SectionHeader
            title="Čo hľadáš?"
            subtitle="Vyber kategóriu a pozri si ponuky zo všetkých zdrojov"
            href="/inzeraty"
            linkLabel="Všetky inzeráty"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {CATEGORY_TREE.map((cat) => (
            <Reveal key={cat.slug} delay={(CATEGORY_TREE.indexOf(cat) % 6) * 50}>
              <GlowCard className="cursor-glow h-full rounded-2xl">
                <Link
                  href={"/inzeraty?category=" + cat.slug}
                  prefetch
                  className="gold-sheen group relative flex h-full flex-col items-center overflow-hidden rounded-2xl bg-ink-200/60 px-5 py-6 text-center ring-1 ring-white/[0.06] backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:ring-brand-400/35 hover:shadow-card-hover"
                >
                  {/* Kovový ikonový kontajner s jemným horným highlightom */}
                  <span
                    aria-hidden
                    className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-ink-100 to-ink-200 text-brand-500 ring-1 ring-white/[0.08] transition-all duration-300 group-hover:scale-[1.06] group-hover:text-brand-700 group-hover:ring-brand-400/40 group-hover:shadow-glow-brand"
                  >
                    {/* Kovový odlesok na ikonovom kontajneri */}
                    <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                    <CategoryIcon slug={cat.slug} className="h-6 w-6" />
                  </span>
                  <span className="mt-4 font-display text-sm font-medium tracking-[-0.01em] text-ink-900">
                    {cat.name}
                  </span>
                  {categoryCounts[cat.slug] !== undefined && (
                    <span className="mt-1 text-xs tabular-nums text-ink-400">
                      {formatCount(categoryCounts[cat.slug] ?? 0)}{" "}
                      {categoryCounts[cat.slug] === 1 ? "inzerát" : "inzerátov"}
                    </span>
                  )}
                  {/* Champagne linka, ktorá sa rozžie pri hoveri */}
                  <span aria-hidden className="gold-line" />
                </Link>
              </GlowCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Populárne produkty */}
      <section className="container-page pt-16">
        <Reveal>
          <SectionHeader
            title="Populárne produkty"
            subtitle="Inzeráty, ktoré ľudia hľadajú najviac"
            href="/inzeraty"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {popular.items.map((listing, index) => (
              <Reveal key={listing.id} delay={(index % 4) * 60}>
                <TiltCard>
                  <ListingCard listing={listing} isLoggedIn={isLoggedIn} />
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Najnovšie inzeráty */}
      <section className="container-page pt-16">
        <Reveal>
          <SectionHeader
            title="Najnovšie inzeráty"
            subtitle="Čerstvo pridané ponuky zo všetkých zdrojov"
            href="/inzeraty?sort=najnovsie"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {latest.items.map((listing, index) => (
              <Reveal key={listing.id} delay={(index % 4) * 60}>
                <TiltCard>
                  <ListingCard listing={listing} isLoggedIn={isLoggedIn} />
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Dôvera a bezpečnosť */}
      <section className="container-page pt-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-ink-100/60 px-6 py-10 ring-1 ring-white/10 backdrop-blur sm:px-10">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/10 blur-[100px]" />
            <h2 className="relative max-w-lg text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
              Seriózny bazár, na ktorý sa môžeš spoľahnúť
            </h2>
            <div className="relative mt-8 grid gap-8 sm:grid-cols-3">
              {TRUST_ITEMS.map((item) => (
                <div key={item.title}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/25 to-accent-500/15 text-brand-600 ring-1 ring-brand-400/25">
                    <item.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-ink-900">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-500">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Pridať inzerát */}
      <section className="container-page pt-10">
        <Reveal>
          <div className="sheen relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-2xl bg-gradient-to-r from-brand-500/15 via-brand-500/5 to-accent-500/10 px-6 py-8 ring-1 ring-brand-400/25 sm:flex-row sm:items-center sm:px-10">
            <div>
              <h2 className="text-xl font-semibold text-ink-900 sm:text-2xl">Máš niečo, čo už nepotrebuješ?</h2>
              <p className="mt-1 text-sm text-ink-500">
                Pridaj inzerát zdarma a predaj rýchlejšie. Trvá to len pár sekúnd.
              </p>
            </div>
            <ButtonLink href="/pridat-inzerat" variant="primary" className="sheen shrink-0">
              <Plus className="h-4 w-4" /> Pridať inzerát
            </ButtonLink>
          </div>
        </Reveal>
      </section>

      {/* AI asistent */}
      <section className="container-page pt-10">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-ink-100/60 p-px text-center ring-1 ring-white/10 backdrop-blur">
            {/* Animovany gradientovy okraj */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-2xl opacity-60"
              style={{
                background:
                  "conic-gradient(from 180deg at 50% 50%, transparent 0deg, rgb(214 184 120 / 0.4) 90deg, transparent 180deg, rgb(196 199 204 / 0.28) 270deg, transparent 360deg)",
                animation: "spin-slow 14s linear infinite",
              }}
            />
            <div className="relative overflow-hidden rounded-[calc(1rem-1px)] bg-ink-100 px-6 py-12 sm:px-12">
              <div aria-hidden className="pointer-events-none absolute inset-0">
                <div className="animate-float-slow absolute -left-16 top-6 h-56 w-56 rounded-full bg-brand-500/20 blur-[100px]" />
                <div
                  className="animate-float-slow absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-accent-500/15 blur-[100px]"
                  style={{ animationDelay: "-4s" }}
                />
              </div>
              <div className="relative">
                <AiOrb className="mx-auto" />
                <h2 className="mt-6 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
                  Nechaj AI, nech ti vyhľadá
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-500 sm:text-base">
                  Napíš, čo hľadáš, a AI asistent ti hneď ukáže aktuálne ponuky s cenami
                  zo všetkých zdrojov.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <OpenChatButton />
                  <ButtonLink href="/inzeraty" variant="glass">
                    Alebo si prezeraj ručne
                  </ButtonLink>
                </div>
                <p className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-ink-400">
                  <span className="inline-flex items-center gap-1"><Zap className="h-3.5 w-3.5" /> Odpovie do sekúnd</span>
                  <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Zadarmo</span>
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

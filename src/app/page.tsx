import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Zap, SearchCheck, Plus } from "lucide-react";
import { SearchBar } from "@/components/layout/SearchBar";
import { ListingCard } from "@/components/listings/ListingCard";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { OpenChatButton } from "@/components/ui/OpenChatButton";
import { CATEGORY_EMOJI, CATEGORY_TREE } from "@/lib/categories";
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
        <h2 className="text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700 sm:flex"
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

  return (
    <div className="pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="animate-float-slow absolute -left-24 top-0 h-96 w-96 rounded-full bg-brand-500/15 blur-[110px]" />
          <div
            className="animate-float-slow absolute -right-16 top-32 h-80 w-80 rounded-full bg-accent-500/10 blur-[110px]"
            style={{ animationDelay: "-4.5s" }}
          />
          <div
            className="animate-float-slow absolute left-1/3 -top-24 h-72 w-72 rounded-full bg-brand-400/10 blur-[120px]"
            style={{ animationDelay: "-2.5s" }}
          />
        </div>
        <div className="container-page relative py-20 text-center sm:py-28">
          <Badge tone="brand" className="animate-fade-up mb-6">
            <Sparkles className="h-3 w-3" /> Bazoš · Bazar.sk · Vinted · jedno hľadanie
          </Badge>
          <h1
            className="animate-fade-up mx-auto max-w-4xl text-4xl font-semibold leading-[1.1] tracking-tight text-ink-900 sm:text-6xl"
            style={{ animationDelay: "0.05s" }}
          >
            Objav svet{" "}
            <span className="animate-gradient-x bg-gradient-to-r from-brand-500 via-accent-500 to-brand-500 bg-clip-text text-transparent">
              nekonečných možností.
            </span>
          </h1>
          <p
            className="animate-fade-up mx-auto mt-5 max-w-xl text-base text-ink-500 sm:text-lg"
            style={{ animationDelay: "0.15s" }}
          >
            Miesto, kde nájdeš presne to, čo hľadáš. Prehľadáme Bazoš, Bazar.sk, Vinted
            aj autobazáre naraz a porovnáme ceny za teba.
          </p>
          <div
            className="animate-fade-up mx-auto mt-9 max-w-2xl rounded-xl bg-ink-100/70 p-1.5 ring-1 ring-white/10 shadow-2xl shadow-black/50 backdrop-blur"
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
              <Link
                href={"/inzeraty?category=" + cat.slug}
                prefetch
                className="group flex h-full flex-col items-center rounded-xl bg-ink-100 p-5 text-center ring-1 ring-white/5 transition-all duration-300 hover:-translate-y-1 hover:bg-ink-100/80 hover:shadow-lg hover:shadow-brand-500/10 hover:ring-brand-400/30"
              >
                <span
                  aria-hidden
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-2xl ring-1 ring-white/5 transition-colors duration-300 group-hover:bg-brand-500/20"
                >
                  {CATEGORY_EMOJI[cat.slug] ?? "📦"}
                </span>
                <span className="mt-3 text-sm font-medium text-ink-900">{cat.name}</span>
                {categoryCounts[cat.slug] !== undefined && (
                  <span className="mt-1 text-xs text-ink-400">
                    {formatCount(categoryCounts[cat.slug] ?? 0)} inzerátov
                  </span>
                )}
              </Link>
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
                <ListingCard listing={listing} isLoggedIn={isLoggedIn} />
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
                <ListingCard listing={listing} isLoggedIn={isLoggedIn} />
              </Reveal>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Dôvera a bezpečnosť */}
      <section className="container-page pt-16">
        <Reveal>
          <div className="rounded-2xl bg-ink-100 px-6 py-10 ring-1 ring-white/5 sm:px-10">
            <h2 className="max-w-lg text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">
              Seriózny bazár, na ktorý sa môžeš spoľahnúť
            </h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-3">
              {TRUST_ITEMS.map((item) => (
                <div key={item.title}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/10 text-brand-600 ring-1 ring-white/5">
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
          <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-gradient-to-r from-brand-500/15 to-accent-500/10 px-6 py-8 ring-1 ring-brand-400/20 sm:flex-row sm:items-center sm:px-10">
            <div>
              <h2 className="text-lg font-semibold text-ink-900 sm:text-xl">Máš niečo, čo už nepotrebuješ?</h2>
              <p className="mt-1 text-sm text-ink-500">
                Pridaj inzerát zdarma a predaj rýchlejšie. Trvá to len pár sekúnd.
              </p>
            </div>
            <ButtonLink href="/pridat-inzerat" variant="glass" className="shrink-0">
              <Plus className="h-4 w-4" /> Pridať inzerát
            </ButtonLink>
          </div>
        </Reveal>
      </section>

      {/* AI asistent */}
      <section className="container-page pt-10">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-ink-100 px-6 py-12 text-center ring-1 ring-white/5 sm:px-12">
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="animate-float-slow absolute -left-16 top-6 h-56 w-56 rounded-full bg-brand-500/15 blur-[90px]" />
              <div
                className="animate-float-slow absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-accent-500/10 blur-[90px]"
                style={{ animationDelay: "-4s" }}
              />
            </div>
            <div className="relative">
              <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/15 ring-1 ring-brand-400/30">
                <span
                  aria-hidden
                  className="animate-orb absolute inset-1 rounded-xl bg-brand-500/40 blur-md"
                />
                <Sparkles className="relative h-6 w-6 text-brand-700" aria-hidden />
              </span>
              <h2 className="mt-5 text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
                Nechaj AI, nech ti vyhľadá
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-ink-500 sm:text-base">
                Napíš, čo hľadáš, a AI asistent ti hneď ukáže aktuálne ponuky s cenami
                zo všetkých zdrojov.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <OpenChatButton />
                <ButtonLink href="/inzeraty" variant="glass">
                  Alebo si prezeraj ručne
                </ButtonLink>
              </div>
              <p className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-ink-400">
                <span className="inline-flex items-center gap-1"><Zap className="h-3.5 w-3.5" /> Odpovie do sekúnd</span>
                <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Zadarmo</span>
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

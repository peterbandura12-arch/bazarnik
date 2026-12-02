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
      <section className="border-b border-ink-200 bg-white">
        <div className="container-page py-14 text-center sm:py-20">
          <Badge tone="brand" className="animate-fade-up mb-5">
            <Sparkles className="h-3 w-3" /> Bazoš · Bazar.sk · Vinted · jedno hľadanie
          </Badge>
          <h1
            className="animate-fade-up mx-auto max-w-3xl text-3xl font-bold tracking-tight text-ink-900 sm:text-5xl sm:leading-[1.15]"
            style={{ animationDelay: "0.05s" }}
          >
            Všetky slovenské bazáre. <span className="text-brand-600">Jedno hľadanie.</span>
          </h1>
          <p
            className="animate-fade-up mx-auto mt-4 max-w-xl text-base text-ink-500"
            style={{ animationDelay: "0.15s" }}
          >
            Prehľadáme Bazoš, Bazar.sk, Vinted aj autobazáre naraz, porovnáme ceny
            a ukážeme len to, čo je naozaj výhodné.
          </p>
          <div
            className="animate-fade-up mx-auto mt-8 max-w-2xl rounded-xl bg-white p-1.5 ring-1 ring-ink-200 shadow-lg shadow-ink-900/5"
            style={{ animationDelay: "0.25s" }}
          >
            <SearchBar />
          </div>
          <div className="animate-fade-up mt-5 flex flex-wrap items-center justify-center gap-2" style={{ animationDelay: "0.35s" }}>
            <span className="text-xs font-medium text-ink-400">Populárne:</span>
            {POPULAR_SEARCHES.map((term) => (
              <Link
                key={term}
                href={"/inzeraty?q=" + encodeURIComponent(term)}
                className="rounded-full border border-ink-200 bg-white px-3 py-1 text-xs font-medium text-ink-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
              >
                {term}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Kategórie */}
      <section className="container-page pt-14">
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
            <Reveal key={cat.slug} delay={(CATEGORY_TREE.indexOf(cat) % 6) * 40}>
              <Link
                href={"/inzeraty?category=" + cat.slug}
                prefetch
                className="group flex h-full flex-col items-center rounded-xl bg-white p-5 text-center ring-1 ring-ink-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink-900/5 hover:ring-brand-300"
              >
                <span
                  aria-hidden
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-2xl transition-colors duration-200 group-hover:bg-brand-100"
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
      <section className="container-page pt-14">
        <Reveal>
          <SectionHeader
            title="Populárne produkty"
            subtitle="Inzeráty, ktoré ľudia hľadajú najviac"
            href="/inzeraty"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {popular.items.map((listing) => (
              <ListingCard key={listing.id} listing={listing} isLoggedIn={isLoggedIn} />
            ))}
          </div>
        </Reveal>
      </section>

      {/* Najnovšie inzeráty */}
      <section className="container-page pt-14">
        <Reveal>
          <SectionHeader
            title="Najnovšie inzeráty"
            subtitle="Čerstvo pridané ponuky zo všetkých zdrojov"
            href="/inzeraty?sort=najnovsie"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {latest.items.map((listing) => (
              <ListingCard key={listing.id} listing={listing} isLoggedIn={isLoggedIn} />
            ))}
          </div>
        </Reveal>
      </section>

      {/* Dôvera a bezpečnosť */}
      <section className="container-page pt-16">
        <Reveal>
          <div className="rounded-2xl border border-ink-200 bg-white px-6 py-10 sm:px-10">
            <h2 className="max-w-lg text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">
              Seriózny bazár, na ktorý sa môžeš spoľahnúť
            </h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-3">
              {TRUST_ITEMS.map((item) => (
                <div key={item.title}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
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
          <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-brand-700 px-6 py-8 sm:flex-row sm:items-center sm:px-10">
            <div>
              <h2 className="text-lg font-semibold text-white sm:text-xl">Máš niečo, čo už nepotrebuješ?</h2>
              <p className="mt-1 text-sm text-brand-100">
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
          <div className="relative overflow-hidden rounded-2xl bg-brand-900 px-6 py-10 text-center sm:px-12">
            <div className="relative">
              <span
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15"
                aria-hidden
              >
                <Sparkles className="h-6 w-6 text-brand-200" />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-white sm:text-2xl">Nechaj AI, nech ti vyhľadá</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-brand-100/90">
                Napíš, čo hľadáš, a AI asistent ti hneď ukáže aktuálne ponuky s cenami
                zo všetkých zdrojov.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <OpenChatButton />
                <ButtonLink href="/inzeraty" variant="glass">
                  Alebo si prezeraj ručne
                </ButtonLink>
              </div>
              <p className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-white/50">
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

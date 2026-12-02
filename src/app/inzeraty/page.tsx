import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingCard } from "@/components/listings/ListingCard";
import { FiltersPanel } from "@/components/listings/FiltersPanel";
import { SortSelect } from "@/components/listings/SortSelect";
import { Pagination } from "@/components/listings/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { searchListings, collectPricedSample, type SortOption } from "@/lib/listings";
import { getCategoryPath, getCategoryNavChips, supportsPriceAnalysis } from "@/lib/categories";
import { computePriceStats, getPriceVerdict } from "@/lib/price-analysis";
import { PriceAnalysis } from "@/components/listings/PriceAnalysis";
import { safeSearchExternal } from "@/lib/meta-search";
import { ExternalResultsSection } from "@/components/search/ExternalResultsSection";
import { getCurrentProfile, isSupabaseConfigured } from "@/lib/supabase/server";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const metadata: Metadata = {
  title: "Inzeráty – vyhľadávanie a filtre",
  description:
    "Prehľadajte všetky inzeráty na Bazárniku. Filtre podľa ceny, lokality, stavu produktu a kategórie.",
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Externé výsledky sa streamujú cez Suspense – nespomalujú hlavný obsah. */
async function ExternalResultsAsync({ q }: { q: string }) {
  const items = await safeSearchExternal(q, 6);
  if (items.length === 0) return null;
  return <ExternalResultsSection items={items} />;
}

function ExternalResultsSkeleton() {
  return (
    <section className="mt-8 animate-pulse rounded-2xl bg-ink-100/60 p-5 ring-1 ring-white/10">
      <div className="mb-4 h-4 w-40 rounded bg-ink-200" />
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-10 rounded-lg bg-ink-200/60" />
        ))}
      </div>
    </section>
  );
}

export default async function ListingsPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  const filters = {
    q: first(sp.q),
    category: first(sp.category),
    minPrice: first(sp.minPrice),
    maxPrice: first(sp.maxPrice),
    location: first(sp.location),
    condition: first(sp.condition),
    source: first(sp.source),
    sort: (first(sp.sort) as SortOption) ?? "najnovsie",
    page: Number(first(sp.page) ?? "1") || 1,
    perPage: 24,
  };

  const profile = isSupabaseConfigured() ? await getCurrentProfile() : null;
  // Analýza cien má zmysel pri hľadaní aj v listovej (konkrétnej) kategórii –
  // v hlavných kategóriách by priemery zmiešaných produktov boli nezmyselné.
  const showPriceAnalysis = Boolean(filters.q) || (filters.category ? supportsPriceAnalysis(filters.category) : false);
  // Externé výsledky (Google/Brave) sa načítajú MIMO kritickú cestu – stránka
  // s vlastnými inzerátmi sa renderuje hneď, externá sekcia doteká cez Suspense.
  const [result, pricedSample] = await Promise.all([
    searchListings(filters),
    showPriceAnalysis ? collectPricedSample(filters) : Promise.resolve([]),
  ]);
  const priceStats = computePriceStats(pricedSample.map((p) => p.price));
  const priceVerdictById = new Map(
    pricedSample
      .map((p) => [p.id, getPriceVerdict(p.price, priceStats.median)] as const)
      .filter(([, v]) => v !== null)
  );
  const categoryPath = filters.category ? getCategoryPath(filters.category) : [];
  const categoryChips = filters.category ? getCategoryNavChips(filters.category) : [];

  const activeParams: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) {
    const val = first(v);
    if (val) activeParams[k] = val;
  }

  return (
    <div className="container-page py-8">
      <nav aria-label="Navigácia kategórií" className="mb-5 text-sm text-ink-500">
        <a href="/" className="transition-colors hover:text-brand-700">Domov</a>
        <span className="mx-1.5 text-ink-300">/</span>
        <a href="/inzeraty" className="transition-colors hover:text-brand-700">Inzeráty</a>
        {categoryPath.map((c) => (
          <span key={c.slug}>
            <span className="mx-1.5 text-ink-300">/</span>
            <span className="font-medium text-ink-800">{c.name}</span>
          </span>
        ))}
      </nav>

      {categoryChips.length > 0 && (
        <nav aria-label="Podkategórie" className="mb-5 flex flex-wrap gap-2">
          {categoryChips.map((chip) => (
            <a
              key={chip.slug}
              href={`/inzeraty?category=${chip.slug}`}
              className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-ink-200/50 px-3.5 py-1.5 text-sm font-medium tracking-[-0.01em] text-ink-600 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400/40 hover:bg-brand-500/[0.08] hover:text-brand-700"
            >
              <span
                aria-hidden
                className="h-1 w-1 rounded-full bg-ink-400 transition-all duration-200 group-hover:bg-brand-500 group-hover:shadow-[0_0_8px_rgb(124_108_255/0.8)]"
              />
              {chip.name}
            </a>
          ))}
        </nav>
      )}

      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold text-ink-900 sm:text-3xl">
          {filters.q
            ? `Výsledky pre „${filters.q}“`
            : categoryPath[categoryPath.length - 1]?.name ?? "Všetky inzeráty"}
        </h1>
        <p className="text-sm text-ink-500">
          {result.isDemo ? "Ukážkové dáta" : `${result.total} inzerátov`}
        </p>
      </div>

      <div className="mb-4 lg:hidden">
        <Suspense fallback={null}>
          <FiltersPanel compact />
        </Suspense>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="lg:w-64 lg:shrink-0">
          <Suspense fallback={null}>
            <FiltersPanel />
          </Suspense>
        </div>

        <div className="min-w-0 flex-1">
          {showPriceAnalysis && <PriceAnalysis stats={priceStats} />}
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-ink-500">
              Strana {result.page}
              {result.total > result.perPage &&
                ` z ${Math.max(1, Math.ceil(result.total / result.perPage))}`}
            </p>
            <Suspense fallback={null}>
              <SortSelect />
            </Suspense>
          </div>

          {result.items.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {result.items.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    isLoggedIn={Boolean(profile)}
                    priceVerdict={showPriceAnalysis ? priceVerdictById.get(listing.id) ?? undefined : undefined}
                  />
                ))}
              </div>
              <Pagination
                page={result.page}
                total={result.total}
                perPage={result.perPage}
                params={activeParams}
              />
            </>
          ) : (
            <EmptyState
              title="Nenašli sme žiadne inzeráty"
              description="Skúste zmeniť vyhľadávací výraz alebo zrušiť časť filtrov."
              action={
                <ButtonLink href="/inzeraty" variant="outline">
                  Zrušiť všetky filtre
                </ButtonLink>
              }
            />
          )}

          {filters.q && (
            <Suspense fallback={<ExternalResultsSkeleton />}>
              <ExternalResultsAsync q={filters.q} />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}

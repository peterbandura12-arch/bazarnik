import Link from "next/link";
import Image from "next/image";
import { ImageOff, MapPin, ExternalLink } from "lucide-react";
import type { UnifiedListing } from "@/types/database";
import { cn, formatPrice, formatRelativeDate, CONDITION_LABELS, buildListingUrl } from "@/lib/utils";
import { getCategoryLabel } from "@/lib/categories";
import type { PriceVerdict } from "@/lib/price-analysis";
import { Badge } from "@/components/ui/Badge";
import { FavoriteButton } from "@/components/listings/FavoriteButton";

const VERDICT_STYLES: Record<string, string> = {
  very_good: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-400/30",
  good: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-400/30",
  fair: "bg-ink-100 text-ink-600 ring-1 ring-white/10",
  high: "bg-amber-100 text-amber-700 ring-1 ring-amber-400/30",
  very_high: "bg-red-100 text-red-700 ring-1 ring-red-400/30",
};

export function ListingCard({
  listing,
  isLoggedIn,
  isFavorite = false,
  priceVerdict,
}: {
  listing: UnifiedListing;
  isLoggedIn: boolean;
  isFavorite?: boolean;
  priceVerdict?: PriceVerdict | null;
}) {
  const href = buildListingUrl(listing);
  const isExternal = listing.source_type === "external";
  const categoryLabel = listing.category_slug
    ? getCategoryLabel(listing.category_slug)
    : undefined;
  const objectPosition =
    listing.focal_x != null && listing.focal_y != null
      ? (listing.focal_x * 100).toFixed(1) + "% " + (listing.focal_y * 100).toFixed(1) + "%"
      : "50% 50%";
  const isFree = listing.price === 0;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-ink-100/70 shadow-card ring-1 ring-white/10 backdrop-blur transition-all duration-300 hover:ring-brand-400/40 hover:shadow-card-hover">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-ink-100">
        {listing.image_url ? (
          <Image
            src={listing.image_url}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            loading="lazy"
            style={{ objectPosition }}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-ink-100 text-ink-300">
            <ImageOff className="h-10 w-10" aria-hidden />
          </div>
        )}

        {/* Gradient na spodku fotky pre citanie badgeov */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink-50/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
          {listing.demo && <Badge tone="warning">Demo</Badge>}
          {isExternal ? (
            <Badge tone="info">
              <ExternalLink className="h-3 w-3" />
              {listing.source_name ?? "Externý zdroj"}
            </Badge>
          ) : (
            <Badge tone="brand">Bazárnik</Badge>
          )}
        </div>

        {priceVerdict && priceVerdict.level !== "fair" && (
          <span
            className={cn(
              "absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide shadow-sm backdrop-blur",
              VERDICT_STYLES[priceVerdict.level]
            )}
            title={priceVerdict.diffPct > 0 ? "+" + priceVerdict.diffPct + " % oproti mediánu vyhľadávania" : priceVerdict.diffPct + " % oproti mediánu vyhľadávania"}
          >
            {priceVerdict.label}
          </span>
        )}
      </Link>

      <div className="absolute right-2.5 top-2.5 z-10 translate-y-[-40px] opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
        <FavoriteButton
          listingId={isExternal ? undefined : listing.id}
          externalListingId={isExternal ? listing.id : undefined}
          initialActive={isFavorite}
          isLoggedIn={isLoggedIn}
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-lg font-bold tabular-nums tracking-tight text-ink-900">
            <span className={cn(isFree && "text-emerald-700")}>
              {formatPrice(listing.price, listing.currency)}
            </span>
          </span>
          {listing.condition && (
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-ink-500 ring-1 ring-white/10">
              {CONDITION_LABELS[listing.condition]}
            </span>
          )}
        </div>

        <h3 className="line-clamp-2-fallback text-sm font-medium leading-snug text-ink-800 transition-colors duration-200 group-hover:text-brand-700">
          <Link href={href}>{listing.title}</Link>
        </h3>

        {categoryLabel && (
          <span className="w-fit text-[11px] font-medium uppercase tracking-wide text-ink-400">
            {categoryLabel}
          </span>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/5 pt-2.5 text-xs text-ink-500">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0 text-ink-400" />
            <span className="truncate">{listing.location ?? "Neuvedené"}</span>
          </span>
          <span className="shrink-0 text-ink-400">{formatRelativeDate(listing.published_at)}</span>
        </div>
      </div>
    </article>
  );
}

import { SOURCE_CATALOG } from "./source-catalog";
import publicRssSources from "./public-rss-sources.json";
import type { createAdminClient } from "./supabase/admin";

/** Definície pre databázu a import. Existujúce nastavenia v databáze sa zachovajú. */
const existingAdapters = new Set(["bazos", "bazarsk", "autobazar"]);

export const CODE_DEFINED_SOURCES = SOURCE_CATALOG.map((source) => ({
  slug: source.slug,
  name: source.name,
  adapter: publicRssSources.some((rss) => rss.slug === source.slug) ? "public-rss" : existingAdapters.has(source.slug) ? source.slug : "universal-feed",
  website_url: source.website,
  feed_url: publicRssSources.find((rss) => rss.slug === source.slug)?.feed ??
    (source.slug === "autobazar" ? "https://www.autobazar.eu/sk/rss.xml" : source.slug === "bazos" ? "https://www.bazos.sk/rss.php" : null),
  is_active: existingAdapters.has(source.slug) || publicRssSources.some((rss) => rss.slug === source.slug),
  notes: source.slug === "bazox"
    ? "Automatický RSS import z GitHub Actions dostal HTTP 403. Vyžaduje overený partnerský prístup."
    : publicRssSources.some((rss) => rss.slug === source.slug)
    ? `Verejný RSS kanál. Import zabezpečuje naplánovaný GitHub Actions workflow. Oblasť: ${source.sector}.`
    : source.slug === "autobazar"
    ? "Doterajší RSS zdroj Autobazar.eu."
    : source.slug === "bazos" || source.slug === "bazarsk"
      ? "Doterajší adaptér zdroja."
      : `Katalóg: ${source.sector}. Vyžaduje overený partnerský feed a konfiguráciu.`,
}));

/** Povýši iba nedotknuté záznamy zo staršej verzie katalógu. */
export async function upgradePublicRssSeeds(admin: ReturnType<typeof createAdminClient>, slug?: string) {
  // Predchádzajúci RSS pokus bol portálom odmietnutý. Zastavíme iba naše pôvodné nastavenie.
  if (!slug || slug === "bazox") {
    const seed = CODE_DEFINED_SOURCES.find((s) => s.slug === "bazox")!;
    const { error } = await admin.from("external_sources").update({
      adapter: seed.adapter, feed_url: null, is_active: false, notes: seed.notes,
    }).eq("slug", "bazox").eq("adapter", "public-rss").eq("feed_url", "https://bazox.sk/feed")
      .eq("notes", "Verejný RSS kanál. Import zabezpečuje naplánovaný GitHub Actions workflow. Oblasť: všeobecná inzercia.");
    if (error) throw new Error(`Aktualizácia Bazox zlyhala: ${error.message}`);
  }
  for (const seed of CODE_DEFINED_SOURCES.filter((s) => (s.adapter === "public-rss" || existingAdapters.has(s.slug)) && (!slug || s.slug === slug))) {
    const catalog = SOURCE_CATALOG.find((s) => s.slug === seed.slug)!;
    const previousNotes = seed.slug === "bazos" || seed.slug === "bazarsk"
      ? "Adaptér je v projekte. Pred aktiváciou overte nastavenie a oprávnenie na import."
      : `Katalóg: ${catalog.sector}. Vyžaduje overený partnerský feed a konfiguráciu.`;
    const { error } = await admin.from("external_sources").update(seed)
      .eq("slug", seed.slug).eq("adapter", "universal-feed").eq("is_active", false)
      .is("feed_url", null)
      .eq("notes", previousNotes);
    if (error) throw new Error(`Aktualizácia RSS zdroja ${seed.slug} zlyhala: ${error.message}`);
  }
}

export function findCodeDefinedSource(slug: string) {
  return CODE_DEFINED_SOURCES.find((source) => source.slug === slug) ?? null;
}

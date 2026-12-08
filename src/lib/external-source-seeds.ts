/**
 * Zdroje definované v kóde – jediný zdroj pravdy pre automatické dopĺňanie
 * záznamov do external_sources. Používa synchronizácia (runSync) aj
 * /api/external-import ( collector bežiaci v GitHub Actions ).
 */
export const CODE_DEFINED_SOURCES: Array<{
  slug: string;
  name: string;
  adapter: string;
  website_url: string;
  feed_url: string;
  notes: string;
}> = [
  {
    slug: "autobazar",
    name: "Autobazar.eu",
    adapter: "autobazar",
    website_url: "https://www.autobazar.eu",
    feed_url: "https://www.autobazar.eu/sk/rss.xml",
    notes:
      "Oficiálny verejný RSS feed – najnovšie inzeráty áut (cca 40 položiek). Import cez GitHub Actions (scripts/autobazar-export.mjs).",
  },
];

/** Nájde definíciu zdroja podľa slugu. */
export function findCodeDefinedSource(slug: string) {
  return CODE_DEFINED_SOURCES.find((s) => s.slug === slug) ?? null;
}

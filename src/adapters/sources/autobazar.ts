import type {
  AdapterSourceConfig,
  ExternalSourceAdapter,
  NormalizedListing,
} from "../types";

/**
 * Cítateľ oficiálneho verejného RSS feedu Autobazar.eu
 * (https://www.autobazar.eu/sk/rss.xml) – feed je určený na strojové
 * čítanie, obsahuje najnovších ~40 inzerátov áut.
 *
 * Feed má nestandardné tagy:
 *  - <thumb>      URL fotky
 *  - <category>   Osobné vozidlá / SUV/Terénne vozidlá / Užitkové vozidlá do 3,5t / Motocykle
 *  - cena je v <description> na konci vo formáte „Cena: 39990 Eur"
 *  - <pubDate> má neštandardný formát „Mon, 14 Sep 2026 21:34:04 + GMT"
 */

const DEFAULT_FEED_URL = "https://www.autobazar.eu/sk/rss.xml";

/** Mapovanie kategórií feedu na slugy Bazárnika (auto-moto). */
const FEED_CATEGORY_MAP: Record<string, string> = {
  "osobné vozidlá": "osobne-automobily",
  "osobne vozidla": "osobne-automobily",
  "suv/terénne vozidlá": "osobne-automobily",
  "suv/terenne vozidla": "osobne-automobily",
  "terénne vozidlá": "osobne-automobily",
  "užitkové vozidlá do 3,5t": "uzitkove-vozidla",
  "uzitkove vozidla do 3,5t": "uzitkove-vozidla",
  "užitkové vozidlá": "uzitkove-vozidla",
  motocykle: "motocykle",
  "štvorkolky": "stvorkolky",
  "stvorkolky": "stvorkolky",
};

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_m, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&")
    .trim();
}

function extractTag(block: string, tag: string): string | null {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  if (!match) return null;
  return decodeEntities(match[1]).replace(/<[^>]+>/g, "").trim() || null;
}

function extractAttr(block: string, tag: string, attr: string): string | null {
  const match = block.match(new RegExp(`<${tag}[^>]*\\s${attr}=["']([^"']+)["']`, "i"));
  return match ? decodeEntities(match[1]) : null;
}

/** „Cena: 12 500 Eur" → 12500. Nečíselné ceny (dohodou, aukcia) → null. */
function parsePriceFromDescription(description: string | null): number | null {
  if (!description) return null;
  const match = description.match(/Cena:\s*([\d][\d\s.,]*?)\s*Eu/i);
  if (!match) return null;
  const cleaned = match[1].replace(/[\s.,](?=\d{3}\b)/g, "").replace(",", ".");
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

/** Neštandardný pubDate („+ GMT") → ISO string. */
function parsePubDate(raw: string | null): string | null {
  if (!raw) return null;
  const fixed = raw.replace(/\+\s*GMT/i, "+0000");
  const date = new Date(fixed);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function mapFeedCategory(raw: string | null): string | null {
  if (!raw) return null;
  const key = raw.toLowerCase().replace(/\s+/g, " ").trim();
  return FEED_CATEGORY_MAP[key] ?? null;
}

function externalIdFromLink(link: string | null): string | null {
  if (!link) return null;
  // URL formát: ...-id33062984.html (aj ...-33062984.html)
  const match = link.match(/-id?(\d+)\.html/i) ?? link.match(/\/inzerat\/(\d+)/i);
  return match ? match[1] : null;
}

export const autobazarAdapter: ExternalSourceAdapter = {
  slug: "autobazar",
  name: "Autobazar.eu",
  websiteUrl: "https://www.autobazar.eu",
  accessDescription:
    "Číta výhradne oficiálny verejný RSS feed Autobazar.eu (/sk/rss.xml), ktorý je určený na strojové čítanie. Bez scrapingu.",

  async fetchListings(config: AdapterSourceConfig): Promise<NormalizedListing[]> {
    const feedUrl = config.feedUrl?.trim() || DEFAULT_FEED_URL;

    const res = await fetch(feedUrl, {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml, */*",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Autobazar.eu RSS vrátil stav ${res.status}`);
    }

    const xml = await res.text();
    const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
    if (blocks.length === 0 && xml.includes("<item")) {
      throw new Error("Autobazar.eu RSS: nepodarilo sa rozobrať položky feedu.");
    }

    const listings: NormalizedListing[] = [];
    for (const block of blocks) {
      const link = extractTag(block, "link");
      const title = extractTag(block, "title");
      const externalId =
        externalIdFromLink(link) ?? extractAttr(block, "item", "id") ?? extractTag(block, "guid");
      if (!link || !title || !externalId) continue;

      const description = extractTag(block, "description");
      const categoryRaw = extractTag(block, "category");

      listings.push({
        externalId,
        url: link,
        title,
        description,
        price: parsePriceFromDescription(description),
        currency: "EUR",
        condition: null,
        brand: null,
        model: null,
        // RSS neobsahuje mesto – Autobazar.eu je celoslovenský portál,
        // na úrovni krajiny je poloha vždy pravdivá.
        location: "Slovensko",
        categorySlug: mapFeedCategory(categoryRaw),
        imageUrl: extractTag(block, "thumb") ?? extractTag(block, "enclosure"),
        publishedAt: parsePubDate(extractTag(block, "pubDate")),
      });
    }

    return listings;
  },
};

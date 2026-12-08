/**
 * Zber oficiálneho verejného RSS feedu Autobazar.eu a import do Bazárnika
 * cez /api/external-import. Beží v GitHub Actions – nezávisle od synchronizácie
 * na Verceli (ktorá môže timeoutovať).
 *
 * Použitie: node scripts/autobazar-export.mjs
 * Env: CRON_SECRET (tajný kľúč), BAZARNIK_URL (default https://bazarnik.vercel.app)
 */

const BASE = process.env.BAZARNIK_URL ?? "https://bazarnik.vercel.app";
const SECRET = process.env.CRON_SECRET;
if (!SECRET) {
  console.error("Chýba CRON_SECRET.");
  process.exit(1);
}

const FEED_URL = "https://www.autobazar.eu/sk/rss.xml";
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** Mapovanie kategórií feedu na slugy Bazárnika (auto-moto). */
const FEED_CATEGORY_MAP = {
  "osobné vozidlá": "osobne-automobily",
  "osobne vozidla": "osobne-automobily",
  "suv/terénne vozidlá": "osobne-automobily",
  "suv/terenne vozidla": "osobne-automobily",
  "terénne vozidlá": "osobne-automobily",
  "užitkové vozidlá do 3,5t": "uzitkove-vozidla",
  "uzitkove vozidla do 3,5t": "uzitkove-vozidla",
  "užitkové vozidlá": "uzitkove-vozidla",
  motocykle: "motocykle",
  štvorkolky: "stvorkolky",
  stvorkolky: "stvorkolky",
};

function decodeEntities(input) {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&")
    .trim();
}

function extractTag(block, tag) {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  if (!match) return null;
  return decodeEntities(match[1]).replace(/<[^>]+>/g, "").trim() || null;
}

/** „Cena: 12 500 Eur" → 12500. Nečíselné ceny (dohodou, aukcia) → null. */
function parsePriceFromDescription(description) {
  if (!description) return null;
  const match = description.match(/Cena:\s*([\d][\d\s.,]*?)\s*Eu/i);
  if (!match) return null;
  const cleaned = match[1].replace(/[\s.,](?=\d{3}\b)/g, "").replace(",", ".");
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function mapFeedCategory(raw) {
  if (!raw) return null;
  return FEED_CATEGORY_MAP[raw.toLowerCase().replace(/\s+/g, " ").trim()] ?? null;
}

function extractAttr(block, tag, attr) {
  const match = block.match(new RegExp(`<${tag}[^>]*\\s${attr}=["']([^"']+)["']`, "i"));
  return match ? decodeEntities(match[1]) : null;
}

function externalIdFromLink(link) {
  if (!link) return null;
  // URL formát: ...-id33062984.html (aj ...-33062984.html)
  const match = link.match(/-id?(\d+)\.html/i) ?? link.match(/\/inzerat\/(\d+)/i);
  return match ? match[1] : null;
}

async function main() {
  const res = await fetch(FEED_URL, {
    headers: { Accept: "application/rss+xml, application/xml, text/xml, */*", "User-Agent": BROWSER_UA },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) {
    throw new Error(`Autobazar.eu RSS vrátil stav ${res.status}`);
  }
  const xml = await res.text();
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];

  const byId = new Map();
  for (const block of blocks) {
    const link = extractTag(block, "link");
    const title = extractTag(block, "title");
    const externalId =
      externalIdFromLink(link) ?? extractAttr(block, "item", "id");
    if (!link || !title || !externalId) continue;
    const description = extractTag(block, "description");
    byId.set(externalId, {
      externalId,
      url: link,
      title,
      description,
      price: parsePriceFromDescription(description),
      currency: "EUR",
      // RSS neobsahuje mesto – Autobazar.eu je celoslovenský portál,
      // na úrovni krajiny je poloha vždy pravdivá. Bez nej import neprijíma.
      location: "Slovensko",
      categorySlug: mapFeedCategory(extractTag(block, "category")),
      imageUrl: extractTag(block, "thumb"),
    });
  }

  console.log(`Autobazar.eu RSS: položiek=${blocks.length}, platných=${byId.size}`);
  if (byId.size === 0) {
    console.warn("Žiadne dáta z feedu – koniec bez importu.");
    process.exit(2);
  }

  const importRes = await fetch(`${BASE}/api/external-import`, {
    method: "POST",
    headers: { Authorization: `Bearer ${SECRET}`, "Content-Type": "application/json" },
    body: JSON.stringify({ source: "autobazar", items: [...byId.values()] }),
    signal: AbortSignal.timeout(120000),
  });
  const text = await importRes.text();
  console.log(`Import: HTTP ${importRes.status} ${text.slice(0, 500)}`);
  if (importRes.status !== 200) process.exit(3);
}

main().catch((err) => {
  console.error("Spracovanie zlyhalo:", err);
  process.exit(1);
});

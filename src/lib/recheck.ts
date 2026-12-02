import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Overenie dostupnosti externých inzerátov priamo na pôvodnom portáli.
 *
 * Feed portálu obsahuje len najnovšie inzeráty – starý, ale stále živý
 * inzerát v ňom už nikdy nepadá, takže podľa neho nemožno rozhodnúť, či je
 * ešte na predaj. Namiesto auto-skryvania po X dňoch bez feedu preto
 * pravidelne sťahujeme detailnú stránku inzerátu a skryjeme IBA inzeráty,
 * ktoré portál jednoznačne hlási ako predané/odstránené (HTTP 404/410,
 * presmerovanie mimo detailu alebo jednoznačný text). Nejednoznačné stavy
 * (blokácia, 5xx, timeout) nič nemenia – overenie sa opakuje pri ďalšom behu.
 */

export interface RecheckOutcome {
  /** Overené, že ešte žijú (aktualizované last_checked_at). */
  rechecked: number;
  /** Potvrdené ako predané/odstránené – skryté (is_available = false). */
  removed: number;
  /** Nejednoznačné – nič sme nezmenili, overenie sa opakuje neskôr. */
  blocked: number;
  errors: string[];
}

/** Koľko inzerátov overíme za jeden beh synchronizácie (jemné tempá aj pri častom behu). */
const RECHECK_BATCH = 20;
/** Pauza medzi dopytmi na portál. */
const RECHECK_DELAY_MS = 250;
/** Timeout jedného dopytu. */
const FETCH_TIMEOUT_MS = 8_000;
/** Časový rozpočet celého rechecku – manuálny sync z adminu beží v maxDuration 60 s. */
const TIME_BUDGET_MS = 30_000;

const LISTING_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
  "Accept-Language": "sk-SK,sk;q=0.9",
};

/** Bazar.sk odmieta dátové IP Vercelu – jeho inzeráty overuje zberač v GitHub Actions (pozri scripts/bazarsk-export.mjs). */
const VERCEL_BLOCKED_SOURCES = new Set(["bazarsk"]);

/**
 * Portálom potvrdené frázy o tom, že inzerát už nie je na predaj.
 * Porovnáva sa bez diakritiky (pozri normalizeText) – chráni to aj proti
 * drobným odchýlkam v kódovaní stránok.
 */
const GONE_MARKERS = [
  "inzerat neexistuje",
  "inzerat uz neexistuje",
  "inzerat bol odstran",
  "inzerat bol vymazan",
  "inzerat expiroval",
  "inzerat nebol najden",
  "ponuka bola odstranena",
  "inzerat byl odstranen",
  "inzerat byl vymazan",
  "inzerat jiz neexistuje",
  "tento inzerat jiz nebyl nalezen",
];

/** „Predané“ hlásime len bez záporu („nebol predaný“ by bol falošný poplach). */
const SOLD_PATTERNS = [/(?<!ne )bol predan/, /(?<!ne )boli predane/];

function stripDiacritics(input: string): string {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function normalizeText(input: string): string {
  return stripDiacritics(input.toLowerCase()).replace(/\s+/g, " ");
}

export function detectGonePage(html: string): boolean {
  const hay = normalizeText(html);
  if (SOLD_PATTERNS.some((pattern) => pattern.test(hay))) return true;
  return GONE_MARKERS.some((marker) => hay.includes(marker));
}

/**
 * Recheck beží len pre zdroje, ktorých detaily dokáže tento hosting sťahovať.
 */
export function isRecheckSupportedHere(sourceSlug: string): boolean {
  if (process.env.VERCEL && VERCEL_BLOCKED_SOURCES.has(sourceSlug)) return false;
  return true;
}

type Probe =
  | { verdict: "alive"; html: string }
  | { verdict: "gone" }
  | { verdict: "unknown" };

async function probeListing(url: string, externalId: string): Promise<Probe> {
  try {
    const res = await fetch(url, {
      headers: LISTING_HEADERS,
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (res.status === 404 || res.status === 410) return { verdict: "gone" };

    if (res.ok) {
      // Presmerovanie mimo detailu (domovská stránka, vyhľadávanie) = inzerát už nie je.
      const originalPath = new URL(url).pathname;
      const finalPath = new URL(res.url).pathname;
      if (finalPath !== originalPath && !finalPath.includes(externalId)) {
        return { verdict: "gone" };
      }
      const html = await res.text();
      if (detectGonePage(html)) return { verdict: "gone" };
      return { verdict: "alive", html };
    }

    // 403/429/5xx – portál nás pravdepodobne brzdí, nič nemeníme.
    return { verdict: "unknown" };
  } catch {
    return { verdict: "unknown" };
  }
}

/**
 * Overí dávku najdlhšie nekontrolovaných živých inzerátov daného zdroja.
 * Volá sa zo synchronizácie – chyby nikdy nesmú zhodiť beh.
 */
export async function recheckSourceListings(
  admin: ReturnType<typeof createAdminClient>,
  sourceId: string,
  sourceSlug: string,
): Promise<RecheckOutcome> {
  const outcome: RecheckOutcome = { rechecked: 0, removed: 0, blocked: 0, errors: [] };
  if (!isRecheckSupportedHere(sourceSlug)) return outcome;

  try {
    const { data: candidates, error } = await admin
      .from("external_listings")
      .select("id, url, external_id")
      .eq("source_id", sourceId)
      .eq("is_available", true)
      .order("last_checked_at", { ascending: true, nullsFirst: true })
      .limit(RECHECK_BATCH);
    if (error) {
      outcome.errors.push(`Recheck: ${error.message.slice(0, 160)}`);
      return outcome;
    }
    if (!candidates || candidates.length === 0) return outcome;

    const deadline = Date.now() + TIME_BUDGET_MS;
    const aliveIds: string[] = [];
    const goneIds: string[] = [];

    for (const row of candidates) {
      if (Date.now() > deadline) break;
      const probe = await probeListing(row.url, row.external_id);
      if (probe.verdict === "alive") {
        aliveIds.push(row.id);
        outcome.rechecked++;
      } else if (probe.verdict === "gone") {
        goneIds.push(row.id);
        outcome.removed++;
      } else {
        outcome.blocked++;
      }
      await new Promise((r) => setTimeout(r, RECHECK_DELAY_MS));
    }

    if (goneIds.length > 0) {
      const { error: hideError } = await admin
        .from("external_listings")
        .update({ is_available: false })
        .eq("source_id", sourceId)
        .in("id", goneIds);
      if (hideError) outcome.errors.push(`Recheck skrytie: ${hideError.message.slice(0, 160)}`);
    }
    if (aliveIds.length > 0) {
      const { error: touchError } = await admin
        .from("external_listings")
        .update({ last_checked_at: new Date().toISOString() })
        .eq("source_id", sourceId)
        .in("id", aliveIds);
      if (touchError) outcome.errors.push(`Recheck dotyk: ${touchError.message.slice(0, 160)}`);
    }
  } catch (err) {
    // Recheck nikdy nesmie spadnúť synchronizáciu.
    outcome.errors.push(`Recheck: ${err instanceof Error ? err.message.slice(0, 160) : "neznáma chyba"}`);
  }

  return outcome;
}

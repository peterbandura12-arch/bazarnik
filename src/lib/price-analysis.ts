/**
 * Analýza cien vyhľadávania – priemer, medián, rozpätie, histogram
 * a hodnotenie jednotlivých inzerátov oproti mediánu.
 */

export type PriceLevel = "very_good" | "good" | "fair" | "high" | "very_high";

export interface PriceStats {
  count: number;
  min: number | null;
  max: number | null;
  average: number | null;
  median: number | null;
  percentiles: { p25: number | null; p75: number | null };
  buckets: { from: number; to: number; count: number }[];
}

export interface PriceVerdict {
  level: PriceLevel;
  label: string;
  diffPct: number;
}

/**
 * Fiktívne „rezervujem si" ceny, ktoré predajcovia zadávajú, keď nechcú uvádzať
 * cenu: 99999, 11111, 8888… (4+ opakovaných cifier) alebo 1 € / 2 €.
 */
function isLikelyFakePrice(p: number): boolean {
  if (p <= 2) return true;
  const digits = String(Math.round(p));
  return digits.length >= 4 && /^(\d)\1+$/.test(digits);
}

/** Medián zo vzostupne zoradeného poľa. */
function medianOfSorted(sorted: number[]): number {
  if (sorted.length === 0) return 0;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function percentileOfSorted(sorted: number[], pos: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.round(pos * (sorted.length - 1))));
  return sorted[idx];
}

/**
 * Odfiltruje nezmyselné ceny, aby nezneisťovali priemer ani medián:
 *  1. fiktívne ceny (99999 €, 1 €, 8888 €…),
 *  2. extrémy voči mediánu (menej ako 1/20 alebo viac ako 50× medián),
 *  3. štatistické odchýlky cez IQR pravidlo (1,5 × medzikvartilové rozpätie).
 * Na malých vzorkách (<5) sa nefiltruje, aby analýza nezlyhala kvôli pár inzerátom.
 */
function filterOutlierPrices(prices: number[]): number[] {
  if (prices.length < 5) return prices;

  let filtered = prices.filter((p) => !isLikelyFakePrice(p));
  if (filtered.length < 5) return filtered;

  let sorted = [...filtered].sort((a, b) => a - b);
  const med = medianOfSorted(sorted);
  if (med > 0) {
    filtered = filtered.filter((p) => p >= med / 20 && p <= med * 50);
    if (filtered.length < 5) return prices.filter((p) => !isLikelyFakePrice(p));
  }

  sorted = [...filtered].sort((a, b) => a - b);
  const q1 = percentileOfSorted(sorted, 0.25);
  const q3 = percentileOfSorted(sorted, 0.75);
  const iqr = q3 - q1;
  if (iqr > 0) {
    const lo = q1 - 1.5 * iqr;
    const hi = q3 + 1.5 * iqr;
    const iqrFiltered = filtered.filter((p) => p >= lo && p <= hi);
    if (iqrFiltered.length >= 5) filtered = iqrFiltered;
  }

  return filtered;
}

/** Vypočíta štatistiky z cien (ignoruje null, nulové, fiktívne a extrémne hodnoty). */
export function computePriceStats(prices: (number | null | undefined)[]): PriceStats {
  const raw = prices
    .filter((p): p is number => typeof p === "number" && Number.isFinite(p) && p > 0);
  const valid = filterOutlierPrices(raw).sort((a, b) => a - b);

  if (valid.length === 0) {
    return {
      count: 0,
      min: null,
      max: null,
      average: null,
      median: null,
      percentiles: { p25: null, p75: null },
      buckets: [],
    };
  }

  const sum = valid.reduce((acc, p) => acc + p, 0);
  const pick = (arr: number[], pos: number) => {
    if (arr.length === 0) return null;
    const idx = Math.min(arr.length - 1, Math.max(0, Math.round(pos * (arr.length - 1))));
    return arr[idx];
  };

  const min = valid[0];
  const max = valid[valid.length - 1];
  const span = max - min;
  const BUCKET_COUNT = 8;
  const buckets: { from: number; to: number; count: number }[] = [];
  if (span === 0) {
    buckets.push({ from: min, to: max, count: valid.length });
  } else {
    for (let i = 0; i < BUCKET_COUNT; i++) {
      buckets.push({
        from: min + (span * i) / BUCKET_COUNT,
        to: min + (span * (i + 1)) / BUCKET_COUNT,
        count: 0,
      });
    }
    let b = 0;
    for (const p of valid) {
      while (b < BUCKET_COUNT - 1 && p > buckets[b].to) b++;
      buckets[b].count++;
    }
  }

  const median =
    valid.length % 2 === 1
      ? pick(valid, 0.5)
      : Math.round(((valid[valid.length / 2 - 1] + valid[valid.length / 2]) / 2) * 100) / 100;

  return {
    count: valid.length,
    min,
    max,
    average: sum / valid.length,
    median,
    percentiles: {
      p25: pick(valid, 0.25),
      p75: pick(valid, 0.75),
    },
    buckets,
  };
}

/** Ohodnotí cenu oproti mediánu podobných inzerátov. */
export function getPriceVerdict(price: number | null | undefined, median: number | null | undefined): PriceVerdict | null {
  if (!price || price <= 0 || !median || median <= 0) return null;
  const ratio = price / median;
  const diffPct = Math.round((ratio - 1) * 100);
  if (ratio <= 0.75) return { level: "very_good", label: "Veľmi výhodná cena", diffPct };
  if (ratio <= 0.92) return { level: "good", label: "Výhodná cena", diffPct };
  if (ratio <= 1.1) return { level: "fair", label: "Priemerná cena", diffPct };
  if (ratio <= 1.3) return { level: "high", label: "Nadpriemerná cena", diffPct };
  return { level: "very_high", label: "Vysoká cena", diffPct };
}

import { readFile } from "node:fs/promises";
import { fetchFeed } from "./public-rss.mjs";

const sources = JSON.parse(await readFile(new URL("../src/lib/public-rss-sources.json", import.meta.url), "utf8"));
const source = sources.find((s) => s.slug === process.argv[2]);
if (!source) throw new Error("Zadajte slug zdroja z public-rss-sources.json.");
const items = await fetchFeed(source);
console.log(`${source.slug}: načítaných ${items.length} ponúk, s fotkou ${items.filter((i) => i.imageUrl).length}, s polohou ${items.filter((i) => i.location).length}.`);
if (!process.argv.includes("--dry-run")) {
  const secret = process.env.CRON_SECRET;
  if (!secret) throw new Error("Chýba CRON_SECRET.");
  const base = (process.env.BAZARNIK_URL ?? "https://bazarnik.vercel.app").replace(/\/$/, "");
  for (let i = 0; i < items.length; i += 25) {
    let response;
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        response = await fetch(`${base}/api/external-import`, {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
          body: JSON.stringify({ source: source.slug, items: items.slice(i, i + 25) }),
          signal: AbortSignal.timeout(300000),
        });
        if (response.ok || ![404, 502, 503, 504].includes(response.status)) break;
      } catch (error) {
        if (attempt === 7) throw error;
      }
      if (attempt < 7) await new Promise((resolve) => setTimeout(resolve, 30000));
    }
    if (!response?.ok) throw new Error(`Import ${source.slug}: HTTP ${response?.status ?? "network"}`);
    const result = await response.json();
    if (!result.ok || result.errors) throw new Error(`Import ${source.slug}: ${JSON.stringify(result)}`);
    console.log(`${source.slug}: +${result.imported}, aktualizované ${result.updated}.`);
  }
}

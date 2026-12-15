import { createHash } from "node:crypto";
import { XMLParser } from "fast-xml-parser";

const parser = new XMLParser({ ignoreAttributes: false, parseTagValue: false });
const MAX_BYTES = 4_000_000;
const MAX_ITEMS = 100;
const CITIES = ["Bratislava", "Košice", "Prešov", "Žilina", "Nitra", "Trnava", "Trenčín", "Banská Bystrica", "Poprad", "Martin", "Prievidza", "Zvolen", "Pezinok", "Senec", "Levice", "Michalovce", "Bardejov", "Komárno", "Lučenec", "Nové Zámky", "Liptovský Mikuláš", "Bernolákovo", "Ružinov", "Petržalka"];
const normalize = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const plain = (s) => String(s ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/\s+/g, " ").trim();
const xmlText = (value) => typeof value === "string" ? value : String(value?.["#text"] ?? "");

function safeUrl(value, domain) {
  try {
    const url = new URL(String(value).replace(/&amp;/g, "&"));
    if (url.protocol !== "https:" || url.username || url.password || !(url.hostname === domain || url.hostname.endsWith(`.${domain}`))) return null;
    url.hash = "";
    return url.href;
  } catch { return null; }
}

function priceFrom(text) {
  const match = text.match(/(?:cena\s*:?\s*)?(\d[\d\s.,]*?)(?:[-–])?\s*(?:EUR|€)(?:\b|\s|[<.,-]|$)/i);
  if (!match) return null;
  let value = match[1].replace(/\s/g, "");
  if (/[.,]\d{3}(?:[.,]\d{3})*$/.test(value)) value = value.replace(/[.,]/g, "");
  else if (value.includes(",") && value.includes(".")) value = value.replace(/\./g, "").replace(",", ".");
  else value = value.replace(",", ".");
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n < 1e10 ? n : null;
}

function dateFrom(value) {
  if (!value) return null;
  const local = String(value).match(/^(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2}):(\d{2})$/);
  if (local) {
    const [, day, month, year, hour, minute, second] = local;
    const guess = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`);
    if (!Number.isFinite(guess.getTime())) return null;
    const offset = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Bratislava", timeZoneName: "shortOffset" }).formatToParts(guess).find((p) => p.type === "timeZoneName")?.value.match(/GMT([+-]\d+)/)?.[1];
    return new Date(guess.getTime() - Number(offset ?? 0) * 3600000).toISOString();
  }
  const date = new Date(String(value));
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

export function parseFeed(xml, source) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error("Nepovolená deklarácia XML.");
  const blocks = xml.match(/<(item|entry)(?:\s[^>]*)?>[\s\S]*?<\/\1>/gi) ?? [];
  const seen = new Set();
  return blocks.slice(0, MAX_ITEMS).flatMap((block) => {
    const parsed = parser.parse(block);
    const item = parsed?.item ?? parsed?.entry;
    if (!item || typeof item !== "object") return [];
    const links = Array.isArray(item.link) ? item.link : [item.link];
    const link = links.find((l) => typeof l === "string" || l?.["@_rel"] === "alternate") ?? links[0];
    const url = safeUrl(typeof link === "string" ? link : link?.["@_href"], source.domain);
    const title = plain(xmlText(item.title)).slice(0, 400);
    if (!url || !title || seen.has(url)) return [];
    seen.add(url);
    const html = xmlText(item.description ?? item.summary ?? item.content);
    const description = plain(html).slice(0, 1200) || null;
    const image = String(item.img ?? "") || html.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
    const city = CITIES.find((c) => new RegExp(`(^|[^a-z])${normalize(c)}([^a-z]|$)`).test(normalize(title)));
    const externalId = `${source.slug}-${createHash("sha256").update(url).digest("hex").slice(0, 24)}`;
    const bazoxCategories = { zvierata: "zvierata", reality: "reality", automoto: "auto-moto", sluzby: "praca-a-sluzby", praca: "praca-a-sluzby" };
    const category = source.slug === "bazox" ? (bazoxCategories[new URL(url).hostname.split(".")[0]] ?? source.category) : source.category;
    return [{ externalId, url, title, description, price: priceFrom(plain(html)), currency: "EUR", location: city ?? null, categorySlug: category, imageUrl: image ? safeUrl(image, source.domain) : null, publishedAt: dateFrom(item.pubDate ?? item.published ?? item.updated) }];
  });
}

// Niektoré RSS sú rozsiahle. Čítame len po prvých 100 kompletných položiek.
export async function fetchFeed(source) {
  const response = await fetch(source.feed, { signal: AbortSignal.timeout(30000), redirect: "error" });
  if (!response.ok || !response.body) throw new Error(`RSS ${source.slug}: HTTP ${response.status}`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let xml = "";
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) { xml += decoder.decode(); break; }
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) throw new Error(`RSS ${source.slug}: prekročený limit veľkosti`);
      xml += decoder.decode(value, { stream: true });
      if ((xml.match(/<\/(?:item|entry)>/gi) ?? []).length >= MAX_ITEMS) break;
    }
  } finally { await reader.cancel().catch(() => {}); }
  const items = parseFeed(xml, source);
  if (!items.length) throw new Error(`RSS ${source.slug}: žiadne platné ponuky`);
  return items;
}

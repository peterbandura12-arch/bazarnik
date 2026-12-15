import assert from "node:assert/strict";
import { parseFeed } from "./public-rss.mjs";

const source = { slug: "test", domain: "example.sk", category: "reality" };
const item = `<item><title>Byt Bratislava</title><link>https://www.example.sk/ad/1</link><description><![CDATA[<img src="https://www.example.sk/photo.jpg"> Cena: 269.800 EUR]]></description><pubDate>Tue, 15 Dec 2026 07:42:22 +0100</pubDate></item>`;
const parsed = parseFeed(`<rss><channel>${item}${item}</channel></rss>`, source);
assert.equal(parsed.length, 1);
assert.equal(parsed[0].price, 269800);
assert.equal(parsed[0].location, "Bratislava");
assert.equal(parsed[0].imageUrl, "https://www.example.sk/photo.jpg");
assert.equal(parsed[0].publishedAt, "2026-12-15T06:42:22.000Z");
assert.equal(parseFeed(item.replace("www.example.sk/ad", "example.sk.evil.test/ad"), source).length, 0);
assert.throws(() => parseFeed("<!DOCTYPE rss><rss />", source));
console.log("RSS parser: kontroly prešli.");

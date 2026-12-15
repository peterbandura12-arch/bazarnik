const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

// Načítanie lokálnych TypeScript definícií bez ďalšej testovacej závislosti.
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  });
  module._compile(outputText, filename);
};

const { SOURCE_CATALOG } = require("../src/lib/source-catalog.ts");
const { CODE_DEFINED_SOURCES, findCodeDefinedSource } = require("../src/lib/external-source-seeds.ts");
const publicRss = require("../src/lib/public-rss-sources.json");
const active = new Set(["bazos", "bazarsk", "autobazar", ...publicRss.map((s) => s.slug)]);
assert.equal(new Set(SOURCE_CATALOG.map((s) => s.slug)).size, SOURCE_CATALOG.length);
assert.equal(new Set(SOURCE_CATALOG.map((s) => s.website)).size, SOURCE_CATALOG.length);
for (const source of SOURCE_CATALOG) {
  assert.match(source.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.equal(new URL(source.website).protocol, "https:");
  const seed = findCodeDefinedSource(source.slug);
  assert.ok(seed);
  assert.equal(seed.website_url, source.website);
  assert.equal(seed.is_active, active.has(source.slug));
  if (seed.adapter === "universal-feed") assert.equal(seed.feed_url, null);
}
assert.equal(CODE_DEFINED_SOURCES.length, SOURCE_CATALOG.length);
assert.equal(findCodeDefinedSource("bazos").adapter, "bazos");
assert.equal(findCodeDefinedSource("bazarsk").adapter, "bazarsk");
assert.equal(findCodeDefinedSource("autobazar").is_active, true);
for (const source of publicRss) {
  const seed = findCodeDefinedSource(source.slug);
  assert.equal(seed.adapter, "public-rss");
  assert.equal(seed.feed_url, source.feed);
}
assert.equal(findCodeDefinedSource("unknown"), null);
console.log(`Katalóg: ${SOURCE_CATALOG.length} zdrojov, kontroly prešli.`);

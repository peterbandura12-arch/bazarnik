-- Aktivácia zdroja Autobazar.eu (oficiálny verejný RSS feed).
-- Feed: https://www.autobazar.eu/sk/rss.xml (najnovších ~40 inzerátov áut).

INSERT INTO external_sources (slug, name, adapter, feed_url, is_active, notes)
VALUES (
  'autobazar',
  'Autobazar.eu',
  'autobazar',
  'https://www.autobazar.eu/sk/rss.xml',
  TRUE,
  'Oficiálny verejný RSS feed – najnovšie inzeráty áut (cca 40 položiek). Kategórie mapované na auto-moto (osobné/SUV → osobne-automobily, užitkové → uzitkove-vozidla, motocykle → motocykle).'
)
ON CONFLICT (slug) DO UPDATE
SET adapter = EXCLUDED.adapter,
    feed_url = EXCLUDED.feed_url,
    is_active = TRUE,
    notes = EXCLUDED.notes;

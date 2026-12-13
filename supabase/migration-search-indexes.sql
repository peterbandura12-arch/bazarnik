-- Dokončenie trigramových indexov pre rýchle fulltextové vyhľadávanie.
--
-- Príčina: vyhľadávanie (ILIKE cez názov + popis + značku + model) nad 50-tisíc
-- inzerátmi občas prekročí statement_timeout → prázdne výsledky hľadania.
-- Trigramové GIN indexy spravia ILIKE '%slovo%' rýchly (milisekundy).
--
-- Spusti v Supabase SQL Editore (Dashboard → SQL Editor → Run). Idempotentné.

create extension if not exists pg_trgm;

-- Indexy z predchádzajúcej migrácie (migration-performance.sql) – idempotentne,
-- keby táto migrácia ešte nebola spustená:
create index if not exists idx_listings_title_trgm
  on public.listings using gin (title gin_trgm_ops);

create index if not exists idx_listings_description_trgm
  on public.listings using gin (description gin_trgm_ops);

create index if not exists idx_external_listings_title_trgm
  on public.external_listings using gin (title gin_trgm_ops);

create index if not exists idx_external_listings_description_trgm
  on public.external_listings using gin (description gin_trgm_ops);

create index if not exists idx_external_listings_brand_trgm
  on public.external_listings using gin (brand gin_trgm_ops);

create index if not exists idx_listings_location_trgm
  on public.listings using gin (location gin_trgm_ops);

create index if not exists idx_external_listings_location_trgm
  on public.external_listings using gin (location gin_trgm_ops);

-- NOVÉ: model (doteraz chýbal → seq scan pri hľadaní v modeli):
create index if not exists idx_listings_model_trgm
  on public.listings using gin (model gin_trgm_ops);

create index if not exists idx_external_listings_model_trgm
  on public.external_listings using gin (model gin_trgm_ops);

-- NOVÉ: značka vo vlastných inzerátoch:
create index if not exists idx_listings_brand_trgm
  on public.listings using gin (brand gin_trgm_ops);

-- Čerstvé štatistiky pre plánovač (rýchle a správne plány dotazov):
analyze public.listings;
analyze public.external_listings;

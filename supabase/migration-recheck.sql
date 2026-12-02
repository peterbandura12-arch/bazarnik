-- Recheck inzeratov na povodnom portali
-- =====================================
-- Zmena zivotneho cyklu: inzeraty sa NESKRYYVAJU automaticky po 7 dnoch
-- bez vyskytu vo feede (feed totiz obsahuje len najnovsie inzeraty, takze
-- stary, ale stale zivy inzerat v nom uz nikdy nepada). Namiesto toho sa
-- obcas overi detailna stranka inzerata priamo na povodnom portali a
-- skryje sa len to, co je tam potvdene ako predane/odstranene.

-- Kedy sme naposledy uspesne overili detail na povodnom portali
-- (NULL = este nikdy, tieto idu do rechecku ako prve).
alter table public.external_listings
  add column if not exists last_checked_at timestamptz;

-- Rychly vyber najstarsie overovanych zivych inzeratov pre recheck.
create index if not exists idx_external_listings_recheck
  on public.external_listings (source_id, last_checked_at)
  where is_available;

-- Jednorazove ozenie: inzeraty skryte stare pravidlo „7 dni bez feedu"
-- vratime spat, ak splnaju parametre (fotka + lokalita). Recheck ich
-- postupne overi na portali a znovu skryje len skutocne predane/odstranene.
-- (Inzeraty bez fotky/lokality zhodi prvy dalsi beh synchronizacie.)
update public.external_listings
set is_available = true,
    last_checked_at = null
where is_available = false
  and coalesce(image_url, '') <> ''
  and coalesce(location, '') <> '';

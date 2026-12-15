# Bazárnik

## Katalóg inzertných portálov

Zoznam portálov pre slovenský trh sa spravuje v `src/lib/source-catalog.ts`. Zahŕňa všeobecné portály aj špecializované a medzinárodné služby dostupné na Slovensku. Ide o priebežne rozšíriteľný zoznam. Dostupnosť jednotlivých webov a podmienky prístupu sa môžu meniť.

Katalóg sa zobrazuje v administrácii **Externé zdroje**, v pätičke a pri externom vyhľadávaní. Chýbajúce zdroje sa pri synchronizácii doplnia do `external_sources`. Existujúce vlastné nastavenia zostanú zachované. Predvolené aktívne zdroje sú Bazoš, Bazar, Autobazar.eu a zdroje v `src/lib/public-rss-sources.json`.

Verejné RSS kanály pre AutoSearch, ZoznamRealit a AReality importuje workflow `public-rss.yml` každú polhodinu a po zmene jeho súborov na vetve `main`. Vyžaduje GitHub secret `CRON_SECRET` zhodný s Vercel prostredím a dostupný Supabase. Voliteľná premenná GitHub Actions `BAZARNIK_URL` nastavuje adresu aplikácie. Importuje sa najviac 100 najnovších položiek na zdroj. Chýbajúca fotka alebo lokalita sa v týchto kanáloch ponechá prázdna. Zmiznutie z obmedzeného feedu samo osebe neznamená predaj. Bazox odmietol požiadavku z GitHub Actions stavom 403, preto je automatický import vypnutý.

Evidencia portálu sama osebe nesynchronizuje inzeráty. Pre ďalší zdroj nastavte v Supabase overenú adresu partnerského JSON/XML/RSS feedu v `feed_url`, adaptér `universal-feed` a po overení oprávnenia na import nastavte `is_active = true`. Univerzálny adaptér očakáva identifikátor, URL a názov ponuky. Konkrétny formát môže vyžadovať samostatný adaptér. Potom spustite synchronizáciu v administrácii. Zdroje bez dostupného oprávneného feedu ponechajte neaktívne.

Kontroly katalógu spustíte cez `npm run test:catalog` a kontrolu typov cez `npm run typecheck`.

Moderná slovenská inzertná platforma kombinujúca vlastné inzeráty používateľov a externé ponuky z povolených zdrojov (oficiálne API / partnerské feedy).

## Technologický stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (CSS-first konfigurácia v `src/app/globals.css`)
- **Supabase** – PostgreSQL, Auth, Storage, Realtime
- **lucide-react** – ikonografia, **zod** – validácia
- **Resend** – e-maily (voliteľné)

## Rýchly štart

```bash
npm install
cp .env.example .env.local   # doplňte hodnoty zo Supabase projektu
npm run dev                  # http://localhost:3000
```

Bez nastaveného Supabase beží aplikácia v **demo režime** – zobrazuje jasne označené ukážkové inzeráty (`Demo` badge + banner). Žiadne demo dáta nie sú prezentované ako reálne ponuky.

## Nastavenie Supabase (poradie krokov)

1. Vytvorte projekt na [supabase.com](https://supabase.com).
2. V SQL editore spustite **`supabase/schema.sql`** (tabuľky, RLS, view `v_listings_search`, funkcie, triggre).
3. Spustite **`supabase/seed-categories.sql`** (12 hlavných kategórií + ~110 podkategórií).
4. Spustite **`supabase/storage.sql`** (verejný bucket `listing-images` s politikami – upload len do vlastného priečinka `{user_id}/...`).
5. Do `.env.local` doplňte `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
6. V Supabase → Authentication → URL Configuration nastavte `SITE_URL` a redirect `http://localhost:3000/auth/callback`.
7. Pre prvého administrátora: po registrácii v databáze `update profiles set role = 'admin' where email = 'vas@email.sk';`

## E-maily (Resend)

- Vytvorte účet na [resend.com](https://resend.com), doplňte `RESEND_API_KEY` a `EMAIL_FROM`.
- Bez kľúča sa e-maily len zalogujú do konzoly servera (aplikácia funguje ďalej).

## Externé zdroje a synchronizácia

- Architektúra adaptérov: `src/adapters/types.ts` (rozhranie `ExternalSourceAdapter`), `src/adapters/registry.ts`.
- Šablóna nového adaptéru: `src/adapters/sources/json-feed.example.ts` – slúži výhradne pre **povolené zdroje** (oficiálne API, partnerské feedy). Zdroje bez legálneho prístupu označte ako nepodporované, nepoužívajte scraping.
- Aktívne zdroje sa zapisujú do tabuľky `external_sources` (stĺpec `adapter_slug`).
- Synchronizácia: `POST /api/cron/sync` s hlavičkou `Authorization: Bearer $CRON_SECRET` (nastavte `CRON_SECRET`). V Supabase Dashboard → Database → Cron, alebo externe (napr. vercel.json cron / GitHub Actions) volajte tento endpoint pravidelne.
- Deduplikácia cez `content_hash` (sha256), aktualizácia existujúcich ponúk, `last_synced_at`.

## Štruktúra

```
src/
  adapters/        # adaptéry externých zdrojov
  app/             # routy App Routeru (stránky, API)
  components/      # UI komponenty (ui/, layout/, listings/, profile/, admin/)
  lib/             # dátová vrstva, Supabase klienti, e-maily, utility
  types/           # zdieľané typy
supabase/          # SQL: schema, seed kategórií, storage
```

## Skripty

- `npm run dev` – vývojový server
- `npm run build` / `npm run start` – produkčný build
- `npm run typecheck` – kontrola typov

## Bezpečnosť

- RLS na všetkých tabuľkách, `is_admin()` security-definer funkcia
- Administrátorské akcie sa overujú na serveri (`/api/admin/actions`), nie len v UI
- Cron endpoint chránený bearer tokenom, validácia vstupov cez zod
- Upload fotografii obmedzený na `10 MB / max. 10 súborov`, iba obrazové typy, do vlastného priečinka používateľa
- Možnosť nahlásiť inzerát, odstrániť účet vrátane údajov

## Známe obmedzenia / roadmapa

- Rate-limiting formulárov zatiaľ nie je implementovaný (odporúčané: Supabase Edge Function alebo middleware s Redis).
- E-mailová verifikácia závisí od nastavení Supabase projektu (Authentication → Email).
- Notifikácie na uložené vyhľadávania: schéma aj UI hotové, napojenie na synchronizačný job je v pláne.
- Google prihlásenie pripravené na doplnenie cez Supabase Auth provider.

<!-- redeploy 2026-12-13T22:16:02.343Z -->

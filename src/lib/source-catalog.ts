/** Portály pre slovenský trh. Zápis v katalógu sám osebe nepovoľuje import. */
export type SourceSector = "všeobecná inzercia" | "vozidlá" | "reality" | "šport a hobby" | "rodina" | "zvieratá" | "poľnohospodárstvo" | "práca";

export interface CatalogSource {
  slug: string;
  name: string;
  website: string;
  sector: SourceSector;
}

export const SOURCE_CATALOG: readonly CatalogSource[] = [
  { slug: "bazos", name: "Bazoš.sk", website: "https://www.bazos.sk", sector: "všeobecná inzercia" },
  { slug: "bazarsk", name: "Bazar.sk", website: "https://www.bazar.sk", sector: "všeobecná inzercia" },
  { slug: "okbazar", name: "OKBazar.sk", website: "https://www.okbazar.sk", sector: "všeobecná inzercia" },
  { slug: "inzercia", name: "Inzercia.sk", website: "https://www.inzercia.sk", sector: "všeobecná inzercia" },
  { slug: "bazox", name: "Bazox.sk", website: "https://bazox.sk", sector: "všeobecná inzercia" },
  { slug: "predamkupim", name: "Predamkupim.sk", website: "https://predamkupim.sk", sector: "všeobecná inzercia" },
  { slug: "inzertos", name: "Inzertos.sk", website: "https://www.inzertos.sk", sector: "všeobecná inzercia" },
  { slug: "webinzeraty", name: "Webinzeraty.sk", website: "https://www.webinzeraty.sk", sector: "všeobecná inzercia" },
  { slug: "inzo", name: "INZO.sk", website: "https://www.inzo.sk", sector: "všeobecná inzercia" },
  { slug: "senzabazar", name: "Senzabazar.sk", website: "https://www.senzabazar.sk", sector: "všeobecná inzercia" },
  { slug: "sellora", name: "Sellora.sk", website: "https://sellora.sk", sector: "všeobecná inzercia" },
  { slug: "aukro-sk", name: "Aukro.sk", website: "https://aukro.sk", sector: "všeobecná inzercia" },
  { slug: "vinted", name: "Vinted.sk", website: "https://www.vinted.sk", sector: "všeobecná inzercia" },
  { slug: "facebook-marketplace", name: "Facebook Marketplace", website: "https://www.facebook.com/marketplace/sk/", sector: "všeobecná inzercia" },
  { slug: "modrykonik", name: "Modrý koník", website: "https://www.modrykonik.sk/market/", sector: "rodina" },
  { slug: "babyburza", name: "BabyBurza.sk", website: "https://www.babyburza.sk/", sector: "rodina" },
  { slug: "babybazar", name: "Baby Bazár", website: "https://www.babybazar.sk/", sector: "rodina" },
  { slug: "autobazar", name: "Autobazar.eu", website: "https://www.autobazar.eu", sector: "vozidlá" },
  { slug: "autobazar-sk", name: "Autobazar.sk", website: "https://www.autobazar.sk", sector: "vozidlá" },
  { slug: "autovia", name: "Autovia.sk", website: "https://www.autovia.sk", sector: "vozidlá" },
  { slug: "autosearch", name: "AutoSearch.sk", website: "https://www.autosearch.sk", sector: "vozidlá" },
  { slug: "auto-inzeraty", name: "Auto-Inzeraty.sk", website: "https://www.auto-inzeraty.sk", sector: "vozidlá" },
  { slug: "motomarket24", name: "MotoMarket24.sk", website: "https://motomarket24.sk", sector: "vozidlá" },
  { slug: "nehnutelnosti", name: "Nehnutelnosti.sk", website: "https://www.nehnutelnosti.sk", sector: "reality" },
  { slug: "topreality", name: "TopReality.sk", website: "https://www.topreality.sk", sector: "reality" },
  { slug: "reality", name: "Reality.sk", website: "https://www.reality.sk", sector: "reality" },
  { slug: "adolia", name: "Adolia.sk", website: "https://adolia.sk", sector: "reality" },
  { slug: "domire", name: "Domire", website: "https://domire.pravda.sk", sector: "reality" },
  { slug: "zoznamrealit", name: "ZoznamRealit.sk", website: "https://www.zoznamrealit.sk", sector: "reality" },
  { slug: "areality", name: "AReality.sk", website: "https://www.areality.sk", sector: "reality" },
  { slug: "byt", name: "Byt.sk", website: "https://www.byt.sk", sector: "reality" },
  { slug: "byty", name: "Byty.sk", website: "https://www.byty.sk", sector: "reality" },
  { slug: "pozemky", name: "Pozemky.sk", website: "https://www.pozemky.sk", sector: "reality" },
  { slug: "bezrealitky", name: "Bezrealitky.sk", website: "https://www.bezrealitky.sk", sector: "reality" },
  { slug: "domoviny", name: "Domoviny.sk", website: "https://domoviny.sk", sector: "reality" },
  { slug: "trh", name: "TRH.sk", website: "https://www.trh.sk", sector: "reality" },
  { slug: "svetnehnutelnosti", name: "SvetNehnuteľností.sk", website: "https://www.svetnehnutelnosti.sk", sector: "reality" },
  { slug: "mtbiker", name: "MTBIKER bazár", website: "https://www.mtbiker.sk/bazar/", sector: "šport a hobby" },
  { slug: "hudobnybazar", name: "Hudobný bazár", website: "https://www.hudobnybazar.sk", sector: "šport a hobby" },
  { slug: "narodnyantikvariat", name: "Národný antikvariát", website: "https://www.narodnyantikvariat.sk", sector: "šport a hobby" },
  { slug: "zooburza", name: "ZooBurza.eu", website: "https://www.zooburza.eu/sk/", sector: "zvieratá" },
  { slug: "zoozoom", name: "ZooZoom.eu", website: "https://zoozoom.eu", sector: "zvieratá" },
  { slug: "agro-obchody", name: "Agro-obchody.sk", website: "https://www.agro-obchody.sk", sector: "poľnohospodárstvo" },
  { slug: "machineryline", name: "Machineryline.sk", website: "https://machineryline.sk", sector: "poľnohospodárstvo" },
  { slug: "profesia", name: "Profesia.sk", website: "https://www.profesia.sk", sector: "práca" },
  { slug: "kariera", name: "Kariera.sk", website: "https://kariera.sk", sector: "práca" },
];

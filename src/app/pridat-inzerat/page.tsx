import type { Metadata } from "next";
import Link from "next/link";
import { Database, LogIn } from "lucide-react";
import { AddListingWizard } from "@/components/listings/AddListingWizard";
import { ButtonLink } from "@/components/ui/Button";
import { getCurrentProfile, isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Pridať inzerát",
  description: "Pridajte vlastný inzerát na Bazárnik zdarma – za pár minút.",
  robots: { index: false },
};

export default async function AddListingPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="container-page flex justify-center py-16">
        <div className="max-w-md rounded-2xl bg-amber-100 p-8 text-center ring-1 ring-amber-400/30">
          <Database className="mx-auto mb-3 h-10 w-10 text-amber-700" />
          <h1 className="text-lg font-bold text-amber-700">Databáza nie je pripojená</h1>
          <p className="mt-2 text-sm text-amber-700/80">
            Pridávanie inzerátov vyžaduje pripojenú databázu Supabase. Dopĺňte prihlasovacie
            údaje do <code>.env.local</code> podľa <code>.env.example</code> a spustite SQL
            skripty z priečinka <code>supabase/</code>.
          </p>
        </div>
      </div>
    );
  }

  const profile = await getCurrentProfile();

  if (!profile) {
    return (
      <div className="container-page flex justify-center py-16">
        <div className="max-w-md rounded-2xl bg-ink-100/70 p-8 text-center ring-1 ring-white/10 backdrop-blur">
          <span className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/10 ring-1 ring-brand-400/25">
            <LogIn className="h-8 w-8 text-brand-600" />
          </span>
          <h1 className="text-lg font-bold text-ink-900">Prihláste sa pre pridanie inzerátu</h1>
          <p className="mt-2 text-sm text-ink-500">
            Inzeráty môžu pridávať len registrovaní používatelia. Registrácia je zdarma
            a trvá menej ako minútu.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <ButtonLink href="/prihlasenie?next=/pridat-inzerat">Prihlásiť sa</ButtonLink>
            <ButtonLink href="/registracia" variant="outline">
              Registrácia
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="mb-1 text-center text-3xl font-semibold text-ink-900">Pridať inzerát</h1>
      <p className="mb-10 text-center text-sm text-ink-500">
        Vyplňte päť jednoduchých krokov. Inzerát môžete kedykoľvek neskôr upraviť.
      </p>
      <AddListingWizard userEmail={profile.email} />
      <p className="mt-6 text-center text-sm text-ink-500">
        Rozmýšľate nad cenou?{" "}
        <Link href="/pomoc" className="text-brand-600 hover:underline">
          Prečítajte si tipy v sekcii Pomoc
        </Link>
        .
      </p>
    </div>
  );
}

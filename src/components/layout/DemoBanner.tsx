import { FlaskConical } from "lucide-react";

export function DemoBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div className="relative border-b border-amber-400/30 bg-amber-100">
      <div className="container-page flex items-center gap-2 py-2 text-xs text-amber-700">
        <FlaskConical className="h-4 w-4 shrink-0" />
        <span>
          <strong>Ukážkový režim (demo).</strong> Databáza nie je pripojená – zobrazujú sa
          ukážkové inzeráty, ktoré nie sú reálnymi ponukami. Pre plnú funkčnosť doplňte
          prihlasovacie údaje Supabase do <code>.env.local</code> (viď <code>.env.example</code>).
        </span>
      </div>
    </div>
  );
}

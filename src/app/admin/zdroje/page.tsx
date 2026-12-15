import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { formatRelativeDate } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";
import { SyncNowButton } from "@/components/admin/SyncNowButton";
import { CODE_DEFINED_SOURCES } from "@/lib/external-source-seeds";

export default async function AdminSourcesPage() {
  const supabase = await createClient();
  const { data: sources } = await supabase
    .from("external_sources")
    .select("*")
    .order("created_at", { ascending: false });

  const storedSlugs = new Set((sources ?? []).map((source) => source.slug));
  const items = [
    ...(sources ?? []).map((source) => ({ ...source, inCatalogOnly: false })),
    ...CODE_DEFINED_SOURCES.filter((source) => !storedSlugs.has(source.slug)).map((source) => ({
      ...source, id: source.slug, is_active: false, last_synced_at: null, inCatalogOnly: true,
    })),
  ];

  return (
    <div>
      <div className="mb-4 rounded-xl ring-1 ring-blue-400/30 bg-blue-100 p-4 text-sm text-blue-800">
        Katalóg zahŕňa portály pre slovenský trh. Zdroje sa ukladajú do databázy pri synchronizácii.
        Na import nastavte overený partnerský feed alebo existujúci adaptér a aktivujte zdroj.
      </div>

      <div className="mb-4">
        <SyncNowButton />
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Žiadne externé zdroje"
          description="Zatiaľ nie je pripojený žiadny externý portál. Architektúra adaptérov je pripravená – nový zdroj doplníte samostatným adaptérom."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-ink-100">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wide text-ink-500">
                <th className="px-4 py-3">Zdroj</th>
                <th className="px-4 py-3">Adaptér</th>
                <th className="px-4 py-3">Stav</th>
                <th className="px-4 py-3">Posledná synchronizácia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink-900">{s.name}</p>
                    <a href={s.website_url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-600 hover:underline">
                      {s.website_url}
                    </a>
                    {s.notes && <p className="mt-1 text-xs text-ink-500">{s.notes}</p>}
                  </td>
                  <td className="px-4 py-3 text-ink-600">{s.adapter}</td>
                  <td className="px-4 py-3">
                    <Badge tone={s.is_active ? "success" : "neutral"}>
                      {s.inCatalogOnly ? "V katalógu" : s.is_active ? "Aktívny" : "Nepripojený"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-ink-600">
                    {s.last_synced_at ? formatRelativeDate(s.last_synced_at) : "nikdy"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import { BarChart3 } from "lucide-react";
import type { PriceStats } from "@/lib/price-analysis";
import { formatPrice } from "@/lib/utils";

const fmt = (v: number | null) => (v == null ? "–" : formatPrice(Math.round(v), "EUR"));

export function PriceAnalysis({ stats }: { stats: PriceStats }) {
  if (stats.count < 3) return null;

  // Gaussova (zvonová) krivka hustoty cien – 48 vzoriek od min po max.
  const curve = stats.curve ?? [];
  const W = 400;
  const H = 120;
  const TOP = 12; // rezerva nad krivkou
  const curvePoints =
    curve.length >= 2
      ? curve
          .map(
            (v, i) =>
              `${((i / (curve.length - 1)) * W).toFixed(1)},${(H - TOP - v * (H - TOP - 4)).toFixed(1)}`
          )
          .join(" ")
      : "";
  const medianX =
    stats.median != null && stats.min != null && stats.max != null && stats.max > stats.min
      ? ((stats.median - stats.min) / (stats.max - stats.min)) * W
      : null;

  return (
    <section className="mb-5 overflow-hidden rounded-2xl bg-ink-100/70 ring-1 ring-white/10 backdrop-blur">
      <header className="flex items-center gap-2 border-b border-white/5 bg-ink-50/40 px-4 py-2.5">
        <BarChart3 className="h-4 w-4 text-brand-600" aria-hidden />
        <h2 className="text-sm font-bold text-ink-900">Analýza cien</h2>
        <span className="ml-auto text-xs text-ink-400">{stats.count} inzerátov s cenou</span>
      </header>

      <div className="grid grid-cols-2 gap-px bg-white/5 sm:grid-cols-4">
        {[
          { label: "Priemer", value: fmt(stats.average) },
          { label: "Medián", value: fmt(stats.median) },
          { label: "Najnižšia", value: fmt(stats.min) },
          { label: "Najvyššia", value: fmt(stats.max) },
        ].map((tile) => (
          <div key={tile.label} className="bg-ink-100 px-4 py-3">
            <p className="text-[11px] font-medium uppercase tracking-wide text-ink-400">{tile.label}</p>
            <p className="mt-0.5 text-lg font-bold text-ink-900">{tile.value}</p>
          </div>
        ))}
      </div>

      <div className="px-4 pb-4 pt-3">
        {curve.length >= 2 ? (
          <div>
            <svg
              viewBox="0 0 400 120"
              className="h-32 w-full"
              role="img"
              aria-label="Gaussova krivka rozloženia cien"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="pa-curve-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgb(124 108 255)" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="rgb(124 108 255)" stopOpacity="0.03" />
                </linearGradient>
              </defs>
              {/* Vyplnená plocha pod krivkou */}
              <polygon points={`0,120 ${curvePoints} 400,120`} fill="url(#pa-curve-fill)" />
              {/* Čiara krivky */}
              <polyline
                points={curvePoints}
                fill="none"
                stroke="rgb(124 108 255)"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Medián */}
              {medianX !== null && (
                <line
                  x1={medianX}
                  y1="14"
                  x2={medianX}
                  y2="120"
                  stroke="rgb(217 70 239)"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
              )}
            </svg>
            <div className="mt-1 flex items-center justify-between gap-2 text-[10px] leading-tight text-ink-400">
              <span>{fmt(stats.min)}</span>
              {medianX !== null && (
                <span className="font-medium text-fuchsia-400">
                  ← medián {fmt(stats.median)}
                </span>
              )}
              <span>{fmt(stats.max)}</span>
            </div>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-ink-400">
            Krivka rozloženia cien sa zobrazí pri väčšom počte inzerátov.
          </p>
        )}
        {stats.min != null && stats.max != null && (
          <p className="mt-1.5 text-center text-[11px] text-ink-400">
            Rozpätie cien: {fmt(stats.min)} – {fmt(stats.max)}
            {stats.percentiles.p25 != null && stats.percentiles.p75 != null && (
              <span className="ml-2 hidden sm:inline">
                · stredných 50 %: {fmt(stats.percentiles.p25)} – {fmt(stats.percentiles.p75)}
              </span>
            )}
          </p>
        )}
      </div>
    </section>
  );
}

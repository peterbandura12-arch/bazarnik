import Link from "next/link";
import { Store } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Bazárnik – domovská stránka">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-600 text-ink-50 shadow-glow-brand transition-transform duration-300 group-hover:scale-105">
        <Store className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="font-display text-xl font-bold tracking-tight text-ink-900">
          Bazár<span className="text-gradient animate-gradient-x">nik</span>
        </span>
      )}
    </Link>
  );
}

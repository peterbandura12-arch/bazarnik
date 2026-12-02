import { Sparkles } from "lucide-react";

/**
 * Podpisovy AI orb Bazarnika - vrstvene svietiace jadro s pulzujucim ambientnym
 * svetlom. Cisto CSS animacie, ziadne JS naklady.
 */
export function AiOrb({ className = "" }: { className?: string }) {
  return (
    <span className={"relative inline-flex items-center justify-center " + className} aria-hidden>
      <span className="animate-orb absolute -inset-4 rounded-full bg-brand-500/25 blur-2xl" />
      <span
        className="animate-orb absolute -inset-2 rounded-full bg-accent-500/20 blur-lg"
        style={{ animationDelay: "-1.6s" }}
      />
      <span className="animate-orb relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/40 via-ink-100 to-accent-500/30 ring-1 ring-white/10 backdrop-blur">
        <Sparkles className="h-6 w-6 text-brand-700" />
      </span>
    </span>
  );
}

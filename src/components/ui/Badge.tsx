import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "brand" | "accent" | "neutral" | "success" | "warning" | "info";

const tones: Record<Tone, string> = {
  brand: "bg-brand-100 text-brand-800 ring-1 ring-brand-400/20",
  accent: "bg-accent-100 text-accent-800 ring-1 ring-accent-400/20",
  neutral: "bg-ink-100 text-ink-600 ring-1 ring-white/10",
  success: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-400/20",
  warning: "bg-amber-100 text-amber-700 ring-1 ring-amber-400/20",
  info: "bg-sky-100 text-sky-700 ring-1 ring-sky-400/20",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium backdrop-blur",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Premium button system — BLACK TITANIUM × CHAMPAGNE GOLD.
 *
 * primary  = kovová champagne gradient s vnútorným highlightom (tmavý text)
 * accent   = TITANIUM — tmavý grafity povrch so strieborným okrajom
 * outline  = GHOST — transparentný, kovový okraj, zlatý hover
 * ghost    = čistý text s jemným podfarbením
 * danger   = tlmené funkčné červená pre deštruktívne akcie
 * glass    = sklo pre CTA na tmavých gradientových plochách
 */
type Variant = "primary" | "accent" | "outline" | "ghost" | "danger" | "glass";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  // PRIMARY GOLD — kovový champagne gradient + vnútorný highlight + sheen
  primary:
    "relative overflow-hidden border border-brand-300/60 bg-[linear-gradient(180deg,#f0e7c9_0%,#e8d9a9_28%,#d6b878_62%,#c2a565_100%)] text-[#14120b] shadow-[0_0_0_1px_rgb(214_184_120/0.35),0_10px_36px_-12px_rgb(214_184_120/0.55),inset_0_1px_0_0_rgb(255_255_255/0.55)] transition-all duration-300 hover:shadow-[0_0_0_1px_rgb(214_184_120/0.55),0_14px_48px_-12px_rgb(214_184_120/0.7),inset_0_1px_0_0_rgb(255_255_255/0.65)] hover:brightness-[1.06] active:scale-[0.98] active:brightness-[0.97] sheen gold-sheen",
  // SECONDARY TITANIUM — tmavý grafity povrch, tenký strieborny okraj
  accent:
    "border border-white/12 bg-gradient-to-b from-ink-200 to-ink-100 text-ink-800 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.06)] hover:border-brand-400/40 hover:text-brand-700 hover:shadow-glow-brand active:scale-[0.98]",
  outline:
    "border border-white/10 bg-ink-100/60 text-ink-800 ring-1 ring-white/5 backdrop-blur hover:border-brand-400/40 hover:text-brand-700 hover:shadow-glow-brand active:scale-[0.98]",
  ghost: "text-ink-500 hover:bg-white/5 hover:text-ink-900",
  danger:
    "border border-red-400/20 bg-gradient-to-b from-red-500/90 to-red-700 text-white shadow-lg shadow-red-950/40 hover:from-red-400 hover:to-red-600 active:scale-[0.98]",
  glass:
    "border border-white/15 bg-white/5 text-ink-900 backdrop-blur hover:bg-white/10 hover:border-brand-400/30 active:scale-[0.98]",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-6 text-base gap-2 rounded-xl",
};

const base =
  "inline-flex items-center justify-center font-medium tracking-[-0.01em] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
  children?: ReactNode;
}

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return (
    <button className={cn(base, variantClasses[variant], sizeClasses[size], className)} {...props} />
  );
}

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: Variant;
  size?: Size;
  children?: ReactNode;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={cn(base, variantClasses[variant], sizeClasses[size], className)} {...props} />
  );
}

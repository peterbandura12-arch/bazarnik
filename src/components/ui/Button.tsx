import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Premium button system — DARK LUXURY 2.0.
 *
 * primary  = fialový brand gradient s glow
 * accent   = ľadovo modrý gradient
 * outline  = kovový okraj, transparentný povrch
 * ghost    = čistý text
 * danger   = deštruktívne akcie
 * glass    = sklo pre CTA na tmavých gradientových plochách
 */
type Variant = "primary" | "accent" | "outline" | "ghost" | "danger" | "glass";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-brand-500 to-brand-400 text-ink-50 shadow-glow-brand hover:from-brand-400 hover:to-brand-600 active:from-brand-600 active:to-brand-700",
  accent:
    "bg-gradient-to-b from-accent-400 to-accent-500 text-ink-50 shadow-glow-accent hover:from-accent-500 hover:to-accent-600 active:from-accent-600 active:to-accent-700",
  outline:
    "border border-white/10 bg-ink-100/60 text-ink-800 ring-1 ring-white/5 backdrop-blur hover:border-brand-400/40 hover:text-brand-700 hover:shadow-glow-brand",
  ghost: "text-ink-600 hover:bg-white/5 hover:text-ink-900",
  danger:
    "bg-gradient-to-b from-red-600 to-red-700 text-white shadow-lg shadow-red-950/40 hover:from-red-500 hover:to-red-700",
  glass:
    "border border-white/15 bg-white/5 text-ink-900 backdrop-blur hover:bg-white/10 hover:border-white/25",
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

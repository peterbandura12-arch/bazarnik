import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Premium button system — FRAMER-INSPIRED.
 *
 * primary  = violet → fuchsia gradientová pilulka so žiarou (ako „Generate Website")
 * light    = biela pilulka s tmavým textom (ako Framer „Start for free today")
 * accent   = ľadovo modrý gradient
 * outline  = sklenený povrch s tenkým okrajom
 * ghost    = čistý text
 * danger   = deštruktívne akcie
 * glass    = sklo pre CTA na tmavých gradientových plochách
 */
type Variant = "primary" | "light" | "accent" | "outline" | "ghost" | "danger" | "glass";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-brand-600 via-purple-500 to-fuchsia-500 text-white shadow-glow-brand hover:from-brand-500 hover:via-purple-500 hover:to-fuchsia-400 active:from-brand-700 active:to-fuchsia-600",
  light:
    "bg-white text-ink-50 shadow-[0_10px_40px_-10px_rgba(168,85,247,0.5)] hover:brightness-95 hover:shadow-[0_12px_48px_-10px_rgba(168,85,247,0.65)]",
  accent:
    "bg-gradient-to-r from-accent-400 to-accent-600 text-ink-50 shadow-glow-accent hover:from-accent-500 hover:to-accent-700 active:from-accent-600 active:to-accent-700",
  outline:
    "border border-white/10 bg-ink-100/60 text-ink-800 ring-1 ring-white/5 hover:border-brand-400/40 hover:text-brand-700 hover:shadow-glow-brand",
  ghost: "text-ink-600 hover:bg-white/5 hover:text-ink-900",
  danger:
    "bg-gradient-to-b from-red-600 to-red-700 text-white shadow-lg shadow-red-950/40 hover:from-red-500 hover:to-red-700",
  glass:
    "border border-white/15 bg-white/5 text-ink-900 backdrop-blur hover:bg-white/10 hover:border-white/25",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-8 px-4 text-xs gap-1.5 rounded-full",
  md: "h-10 px-5 text-sm gap-2 rounded-full",
  lg: "h-12 px-7 text-base gap-2 rounded-full",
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

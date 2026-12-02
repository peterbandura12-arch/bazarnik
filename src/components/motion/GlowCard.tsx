"use client";

import { useCallback, type MouseEvent, type ReactNode } from "react";

/**
 * Karta s kurzorom riadeným champagne pozorom.
 * Pri pohybe myši nastaví CSS premenné --glow-x/--glow-y, ktoré využíva
 * utilita .cursor-glow v globals.css. Vizuálne je to jemné — žiadne
 * prekresľovanie Reactu, iba CSS premenné.
 */
export function GlowCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const handleMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--glow-x", `${((e.clientX - rect.left) / rect.width) * 100}%`);
    el.style.setProperty("--glow-y", `${((e.clientY - rect.top) / rect.height) * 100}%`);
  }, []);

  return (
    <div onMouseMove={handleMove} className={className}>
      {children}
    </div>
  );
}

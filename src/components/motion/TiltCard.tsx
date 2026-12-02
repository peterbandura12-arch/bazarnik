"use client";

import type { ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * Interaktivna 3D produktova karta: jemny tilt podla pozicie kurzora
 * s spring fyzikou a elegiantnym navratom do pokojoveho stavu.
 * Pri prefers-reduced-motion sa tilt vypne.
 */
export function TiltCard({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(pointerY, [0, 1], [5, -5]), {
    stiffness: 180,
    damping: 18,
    mass: 0.4,
  });
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-5, 5]), {
    stiffness: 180,
    damping: 18,
    mass: 0.4,
  });

  if (reduceMotion) return <div className="h-full">{children}</div>;

  return (
    <motion.div
      className="h-full [transform-style:preserve-3d]"
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        pointerX.set((event.clientX - rect.left) / rect.width);
        pointerY.set((event.clientY - rect.top) / rect.height);
      }}
      onPointerLeave={() => {
        pointerX.set(0.5);
        pointerY.set(0.5);
      }}
    >
      {children}
    </motion.div>
  );
}

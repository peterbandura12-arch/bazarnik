"use client";

import { Sparkles } from "lucide-react";
import { useChat } from "@/components/ai/ChatProvider";

/** Tlacitko, ktore priamo otvori plavajuci AI chat (zdielany stav cez ChatProvider). */
export function OpenChatButton({ className }: { className?: string }) {
  const { setChatOpen } = useChat();

  return (
    <button
      type="button"
      onClick={() => setChatOpen(true)}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-brand-500 to-brand-400 px-6 py-3 text-sm font-bold text-ink-50 shadow-glow-brand transition-all duration-200 hover:scale-105 hover:from-brand-400 hover:to-brand-600 active:scale-100"
      }
    >
      <Sparkles className="h-4 w-4" />
      Spustiť AI asistenta
    </button>
  );
}

"use client";

import { useRef, useState } from "react";
import { AlertCircle, ImagePlus, Loader2, RefreshCw, Sparkles, Wand2, X } from "lucide-react";
import { getCategoryLabel } from "@/lib/categories";

export interface AiListingDraft {
  title: string;
  description: string;
  price: number;
  condition: "nove" | "ako_nove" | "pouzite" | "na_diely";
  categorySlug: string;
  brand: string;
  model: string;
  location: string;
}

interface AiImagePart {
  mime_type: string;
  data: string;
  preview: string;
}

const MAX_PHOTOS = 3;
const MAX_SIDE = 1024;

/** Fotka stiahne na max 1024 px JPEG base64 – malý payload pre AI aj pre sieť. */
async function fileToImagePart(file: File): Promise<AiImagePart> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("canvas");
  }
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
  return {
    mime_type: "image/jpeg",
    data: dataUrl.slice(dataUrl.indexOf(",") + 1),
    preview: dataUrl,
  };
}

export function ListingAiAssistant({
  onApply,
}: {
  onApply: (draft: AiListingDraft) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<AiImagePart[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<AiListingDraft | null>(null);

  function addPhotos(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    const room = MAX_PHOTOS - photos.length;
    const picked = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, room);
    if (picked.length === 0) return;

    for (const file of picked) {
      void fileToImagePart(file)
        .then((part) => {
          setPhotos((p) => (p.length >= MAX_PHOTOS ? p : [...p, part]));
        })
        .catch(() => {
          setError("Jednu fotku sa nepodarilo načítať – skúste iný formát (JPG/PNG).");
        });
    }
  }

  function removePhoto(index: number) {
    setPhotos((p) => p.filter((_, i) => i !== index));
  }

  async function generate(): Promise<void> {
    const clean = text.trim();
    if (loading) return;
    if (clean.length < 10 && photos.length === 0) {
      setError(
        "Pridajte aspoň jednu fotku predmetu alebo napíšte, čo predávate (aspoň jedna veta)."
      );
      return;
    }

    setLoading(true);
    setError(null);
    setDraft(null);

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch("/api/ai/listing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: clean,
            images: photos.map(({ mime_type, data }) => ({ mime_type, data })),
          }),
          signal: AbortSignal.timeout(90_000),
        });
        const data = (await res.json().catch(() => null)) as
          | { ok: boolean; data?: AiListingDraft; error?: string }
          | null;

        if (data?.ok && data.data) {
          setDraft(data.data as AiListingDraft);
          setError(null);
          setLoading(false);
          return;
        }

        // Prechodové zlyhanie AI (502/503/504) – automaticky skúsime ešte raz.
        if (res.status >= 500 && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1500));
          continue;
        }

        setError(data?.error ?? `Generovanie sa nepodarilo (stav ${res.status}). Skúste to znova.`);
        setLoading(false);
        return;
      } catch (err) {
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 1500));
          continue;
        }
        const msg =
          err instanceof Error && err.name === "TimeoutError"
            ? "Odpoveď trvala príliš dlho. Skúste to znova o chvíľu."
            : "Spojenie so serverom zlyhalo. Skontrolujte internet a skúste to znova.";
        setError(msg);
        setLoading(false);
        return;
      }
    }
    setLoading(false);
  }

  const hasDraft = Boolean(draft);
  const canGenerate = text.trim().length >= 10 || photos.length > 0;

  return (
    <div className="rounded-xl border border-brand-200 bg-gradient-to-br from-brand-50 via-ink-100 to-violet-50 p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-400 text-ink-50">
          <Wand2 className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-bold text-ink-900">AI pomocník pri inzeráte</h3>
        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-700">
          Beta
        </span>
      </div>
      <p className="mb-3 text-xs text-ink-500">
        Ofoťte predmet (alebo pridajte fotky z telefónu) a prípadne dopíšte detaily – AI z toho
        pripraví celý inzerát: názov, popis, kategóriu, cenu aj stav.
      </p>

      {/* Fotky */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {photos.map((photo, i) => (
          <div key={photo.preview} className="group relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.preview}
              alt={`Fotka ${i + 1}`}
              className="h-16 w-16 rounded-lg border border-white/10 object-cover"
            />
            <button
              type="button"
              onClick={() => removePhoto(i)}
              aria-label={`Odstrániť fotku ${i + 1}`}
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white shadow transition hover:bg-red-400"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {photos.length < MAX_PHOTOS && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-white/20 text-ink-400 transition hover:border-brand-400/50 hover:text-brand-700"
            aria-label="Pridať fotku predmetu"
          >
            <ImagePlus className="h-5 w-5" />
            <span className="text-[10px] font-medium">fotka</span>
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            addPhotos(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        maxLength={1000}
        placeholder="Nepovinné: predám… (značka, stav, cena, lokalita)"
        className="w-full rounded-lg border border-white/10 bg-ink-100 p-3 text-sm outline-none focus:border-brand-500"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void generate()}
          disabled={loading || hasDraft || !canGenerate}
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-400 px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 active:scale-95 disabled:opacity-40"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {photos.length > 0 ? "analyzujem fotky… (cca 5–15 s)" : "pracujem na návrhu… (cca 5–10 s)"}
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              {photos.length > 0 ? "vygenerovať návrh z fotiek" : "vygenerovať AI návrh"}
            </>
          )}
        </button>
        {hasDraft && !loading && (
          <button
            type="button"
            onClick={() => void generate()}
            className="flex items-center gap-1.5 rounded-full border border-brand-300 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            vygenerovať iný návrh
          </button>
        )}
      </div>
      {error && (
        <p className="mt-2 flex items-start gap-1.5 text-sm text-red-600" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {error}{" "}
            <button
              type="button"
              onClick={() => void generate()}
              className="font-semibold underline hover:text-red-700"
            >
              Skúsiť znova
            </button>
          </span>
        </p>
      )}
      {draft && !loading && (
        <div className="mt-3 rounded-lg border border-brand-200 bg-ink-100 p-3 text-sm">
          <p className="font-semibold text-ink-900">{draft.title}</p>
          <p className="mt-1 whitespace-pre-line text-ink-600">{draft.description}</p>
          <p className="mt-1 text-ink-500">
            Cena: <strong>{draft.price === 0 ? "darujem" : `${draft.price} €`}</strong> · stav:{" "}
            <strong>{draft.condition}</strong> · kategória:{" "}
            <strong>{getCategoryLabel(draft.categorySlug) ?? draft.categorySlug}</strong>
          </p>
          <button
            type="button"
            onClick={() => onApply(draft)}
            className="mt-2 flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" />
            použiť údaje
          </button>
        </div>
      )}
    </div>
  );
}

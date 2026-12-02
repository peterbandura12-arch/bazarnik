import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 30;

/**
 * Fronta externých inzerátov na overenie priamo na pôvodnom portáli.
 * Volá ju zberač v GitHub Actions (Bazar.sk odmieta dátové IP Vercelu) s
 * hlavičkou Authorization: Bearer <CRON_SECRET>. Vráti najdlhšie
 * nekontrolované živé inzeráty daného zdroja; výsledok overenia pošle
 * zberač späť cez /api/external-import (checkedExternalIds /
 * removedExternalIds).
 */
async function handle(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Neautorizované." }, { status: 401 });
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "Databáza nie je pripojená." }, { status: 503 });
  }

  const url = new URL(request.url);
  const sourceSlug = url.searchParams.get("source") ?? "";
  if (!sourceSlug) {
    return NextResponse.json({ error: "Chýba parameter source." }, { status: 400 });
  }
  const limitRaw = Number(url.searchParams.get("limit") ?? "30");
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.trunc(limitRaw), 1), 100) : 30;

  const admin = createAdminClient();
  const { data: source } = await admin
    .from("external_sources")
    .select("id")
    .eq("slug", sourceSlug)
    .maybeSingle();
  if (!source) {
    return NextResponse.json({ error: `Zdroj "${sourceSlug}" neexistuje.` }, { status: 404 });
  }

  const { data: rows } = await admin
    .from("external_listings")
    .select("external_id, url")
    .eq("source_id", source.id)
    .eq("is_available", true)
    .order("last_checked_at", { ascending: true, nullsFirst: true })
    .limit(limit);

  return NextResponse.json({
    ok: true,
    items: (rows ?? []).map((row) => ({ externalId: row.external_id, url: row.url })),
  });
}

export async function GET(request: Request) {
  return handle(request);
}

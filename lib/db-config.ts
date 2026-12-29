import { supabaseAdmin } from "./supabase";
import type { PainelConfig } from "./lead-status";

/** Kanbans, etapas, etiquetas e campos do painel, já ordenados. Server-only. */
export async function getConfig(): Promise<PainelConfig & { error?: string }> {
  const [k, e, t, c] = await Promise.all([
    supabaseAdmin.from("accyon_kanbans").select("*").order("ordem"),
    supabaseAdmin.from("accyon_etapas").select("*").order("ordem"),
    supabaseAdmin.from("accyon_etiquetas").select("*").order("ordem"),
    supabaseAdmin.from("accyon_campos").select("*").order("ordem"),
  ]);
  const error = k.error ?? e.error ?? t.error ?? c.error;
  if (error) console.error("[db-config] getConfig:", error.message);
  return {
    kanbans: k.data ?? [],
    etapas: e.data ?? [],
    etiquetas: t.data ?? [],
    campos: c.data ?? [],
    error: error?.message,
  };
}

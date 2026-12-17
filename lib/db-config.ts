import { supabaseAdmin } from "./supabase";
import type { PainelConfig } from "./lead-status";

/** Etapas, etiquetas e campos do painel, já ordenados. Server-only. */
export async function getConfig(): Promise<PainelConfig & { error?: string }> {
  const [e, t, c] = await Promise.all([
    supabaseAdmin.from("accyon_etapas").select("*").order("ordem"),
    supabaseAdmin.from("accyon_etiquetas").select("*").order("ordem"),
    supabaseAdmin.from("accyon_campos").select("*").order("ordem"),
  ]);
  const error = e.error ?? t.error ?? c.error;
  if (error) console.error("[db-config] getConfig:", error.message);
  return {
    etapas: e.data ?? [],
    etiquetas: t.data ?? [],
    campos: c.data ?? [],
    error: error?.message,
  };
}

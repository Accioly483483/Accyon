import { supabaseAdmin } from "./supabase";
import type { LeadMetadata } from "./metadata";

export interface LeadInput {
  form_slug: string;
  nome: string;
  email: string;
  whatsapp: string; // só dígitos
  empresa: string;
  servicos: string[];
  respostas: Record<string, unknown>;
  utms: Record<string, string>;
  metadata: LeadMetadata;
}

export interface Lead extends LeadInput {
  id: string;
  created_at: string;
  status: string;
  notas?: string;
  etiquetas?: string[]; // ids de accyon_etiquetas
  campos?: Record<string, unknown>; // { id do campo: valor }
}

/**
 * Dedup escopo-consciente: o mesmo lead pode enviar formulários diferentes
 * (form_slug diferente), mas não o mesmo formulário duas vezes.
 * Retorna o lead existente se achar, senão null.
 */
export async function findDuplicate(
  formSlug: string,
  email: string,
  whatsappDigits: string,
): Promise<Lead | null> {
  // Segurança: nunca montar .or() com texto do usuário (injeção de filtro PostgREST).
  // Cada critério vai por um filtro parametrizado do supabase-js, em consultas separadas.
  const normEmail = email.trim().toLowerCase();
  const porWhats = supabaseAdmin
    .from("accyon_leads")
    .select("*")
    .eq("form_slug", formSlug)
    .eq("whatsapp", whatsappDigits)
    .limit(1);
  // Sem e-mail (LP de sites), compara só o WhatsApp: e-mail vazio casaria com
  // todo lead anterior sem e-mail e marcaria cada envio novo como duplicado.
  const porEmail = normEmail
    ? supabaseAdmin
        .from("accyon_leads")
        .select("*")
        .eq("form_slug", formSlug)
        // igualdade exata (sem ilike: PostgREST trata * como curinga). E-mail é gravado em minúsculas pelo /api/leads.
        .eq("email", normEmail)
        .limit(1)
    : null;

  const [w, e] = await Promise.all([porWhats, porEmail]);
  const error = w.error ?? e?.error;
  if (error) {
    console.error("[db-leads] findDuplicate:", error.message);
    return null; // não bloqueia o envio por falha na checagem
  }
  return ((w.data?.[0] ?? e?.data?.[0]) as Lead) ?? null;
}

/** Todas as leads, mais novas primeiro. Uso do painel (server, service_role). */
export async function listLeads() {
  const { data, error } = await supabaseAdmin
    .from("accyon_leads")
    .select("*")
    .order("created_at", { ascending: false });
  return { leads: (data ?? []) as Lead[], error };
}

export async function saveLead(input: LeadInput): Promise<Lead> {
  const { data, error } = await supabaseAdmin
    .from("accyon_leads")
    .insert(input)
    .select("*")
    .single();

  if (error) {
    console.error("[db-leads] saveLead:", error.message);
    throw new Error("Não foi possível salvar. Tente novamente.");
  }
  return data as Lead;
}

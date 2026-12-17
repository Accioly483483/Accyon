"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/require-admin";
import type { Lead } from "@/lib/db-leads";

/** Etapa existe em accyon_etapas? */
async function etapaExiste(slug: string) {
  const { data } = await supabaseAdmin
    .from("accyon_etapas")
    .select("slug")
    .eq("slug", String(slug ?? ""))
    .maybeSingle();
  return !!data;
}

export interface NovoLead {
  nome: string;
  empresa: string;
  whatsapp: string;
  email: string;
  nicho: string;
  cidade: string;
  observacoes: string;
  status: string;
}

/** Lead criado à mão no painel (form_slug "manual"). */
export async function createLead(
  input: NovoLead,
): Promise<{ lead?: Lead; error?: string }> {
  await requireAdmin();
  const t = (s: unknown, max = 200) => String(s ?? "").trim().slice(0, max);
  const nome = t(input.nome);
  if (!nome) return { error: "Informe o nome." };
  if (!(await etapaExiste(input.status))) return { error: "Etapa inválida." };
  const email = t(input.email).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "E-mail inválido." };
  // Mesma convenção da prospecção: só dígitos; "+" na frente = número internacional.
  const zap = t(input.whatsapp, 40);
  const digits = zap.replace(/\D/g, "");
  const whatsapp = digits ? (zap.startsWith("+") ? "+" : "") + digits : "";

  const respostas: Record<string, string> = {};
  if (t(input.nicho)) respostas["Nicho"] = t(input.nicho);
  if (t(input.cidade)) respostas["Cidade"] = t(input.cidade);
  if (t(input.observacoes, 5000)) respostas["Observações"] = t(input.observacoes, 5000);

  const { data, error } = await supabaseAdmin
    .from("accyon_leads")
    .insert({
      form_slug: "manual",
      nome,
      email,
      whatsapp,
      empresa: t(input.empresa),
      respostas,
      status: input.status,
    })
    .select("*")
    .single();
  if (error) {
    console.error("[admin] createLead:", error.message);
    return { error: "Não foi possível criar o lead." };
  }
  revalidatePath("/admin", "layout");
  return { lead: data as Lead };
}

export async function updateLeadNotas(
  id: string,
  notas: string,
): Promise<{ error?: string }> {
  await requireAdmin();
  const { error } = await supabaseAdmin
    .from("accyon_leads")
    .update({ notas: String(notas ?? "").slice(0, 5000) })
    .eq("id", id);
  if (error) {
    console.error("[admin] updateLeadNotas:", error.message);
    return { error: "Não foi possível salvar as notas." };
  }
  revalidatePath("/admin", "layout");
  return {};
}

export async function updateLeadStatus(
  id: string,
  status: string,
): Promise<{ error?: string }> {
  await requireAdmin();
  if (!(await etapaExiste(status))) return { error: "Etapa inválida." };

  const { error } = await supabaseAdmin
    .from("accyon_leads")
    .update({ status })
    .eq("id", id);
  if (error) {
    console.error("[admin] updateLeadStatus:", error.message);
    return { error: "Não foi possível mover a lead." };
  }
  revalidatePath("/admin", "layout");
  return {};
}

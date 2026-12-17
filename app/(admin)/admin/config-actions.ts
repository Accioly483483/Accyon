"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/require-admin";
import {
  isTipoCampo,
  temOpcoes,
  type Campo,
  type TipoEtapa,
} from "@/lib/lead-status";

type Res = { error?: string };
const t = (s: unknown, max = 60) => String(s ?? "").trim().slice(0, max);
const cor = (s: unknown) => (/^#[0-9a-f]{6}$/i.test(String(s)) ? String(s) : "#64748b");
const TIPOS_ETAPA: TipoEtapa[] = ["aberta", "ganho", "perdido"];

function fim(error: { message: string } | null, onde: string, msg: string): Res {
  if (error) {
    console.error(`[admin] ${onde}:`, error.message);
    return { error: msg };
  }
  revalidatePath("/admin", "layout");
  return {};
}

async function proximaOrdem(tabela: string) {
  const { data } = await supabaseAdmin
    .from(tabela)
    .select("ordem")
    .order("ordem", { ascending: false })
    .limit(1);
  return (data?.[0]?.ordem ?? -1) + 1;
}

/* ---------------- Etapas ---------------- */

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "") || "etapa";

export async function saveEtapa(input: {
  slug?: string;
  nome: string;
  cor: string;
  tipo: string;
}): Promise<Res> {
  await requireAdmin();
  const nome = t(input.nome);
  if (!nome) return { error: "Informe o nome da etapa." };
  const tipo = TIPOS_ETAPA.includes(input.tipo as TipoEtapa) ? input.tipo : "aberta";
  const dados = { nome, cor: cor(input.cor), tipo };

  if (input.slug) {
    const { error } = await supabaseAdmin.from("accyon_etapas").update(dados).eq("slug", input.slug);
    return fim(error, "saveEtapa", "Não foi possível salvar a etapa.");
  }
  // Slug novo, único: "Pós-venda" vira "pos_venda", e "pos_venda_2" se já existir.
  const base = slugify(nome);
  const { data: iguais } = await supabaseAdmin
    .from("accyon_etapas")
    .select("slug")
    .like("slug", `${base}%`);
  const usados = new Set((iguais ?? []).map((r) => r.slug));
  let slug = base;
  for (let i = 2; usados.has(slug); i++) slug = `${base}_${i}`;
  const { error } = await supabaseAdmin
    .from("accyon_etapas")
    .insert({ slug, ...dados, ordem: await proximaOrdem("accyon_etapas") });
  return fim(error, "saveEtapa", "Não foi possível criar a etapa.");
}

/** Exclui a etapa e leva as leads dela para `destino`. */
export async function deleteEtapa(slug: string, destino: string): Promise<Res> {
  await requireAdmin();
  if (slug === destino) return { error: "Escolha outra etapa para as leads." };
  const { data: etapas } = await supabaseAdmin.from("accyon_etapas").select("slug");
  const slugs = (etapas ?? []).map((e) => e.slug);
  if (!slugs.includes(slug) || !slugs.includes(destino)) return { error: "Etapa inválida." };
  const mover = await supabaseAdmin.from("accyon_leads").update({ status: destino }).eq("status", slug);
  if (mover.error) return fim(mover.error, "deleteEtapa", "Não foi possível mover as leads.");
  const { error } = await supabaseAdmin.from("accyon_etapas").delete().eq("slug", slug);
  return fim(error, "deleteEtapa", "Não foi possível excluir a etapa.");
}

/* ---------------- Ordem (etapas, etiquetas, campos) ---------------- */

const CHAVE = { accyon_etapas: "slug", accyon_etiquetas: "id", accyon_campos: "id" } as const;

/** Grava a ordem na sequência recebida (chaves = slugs ou ids). */
export async function reordenar(tabela: keyof typeof CHAVE, chaves: string[]): Promise<Res> {
  await requireAdmin();
  const col = CHAVE[tabela];
  if (!col) return { error: "Tabela inválida." };
  const results = await Promise.all(
    chaves.map((k, ordem) => supabaseAdmin.from(tabela).update({ ordem }).eq(col, k)),
  );
  return fim(results.find((r) => r.error)?.error ?? null, "reordenar", "Não foi possível reordenar.");
}

/* ---------------- Etiquetas ---------------- */

export async function saveEtiqueta(input: { id?: string; nome: string; cor: string }): Promise<Res> {
  await requireAdmin();
  const nome = t(input.nome, 40);
  if (!nome) return { error: "Informe o nome da etiqueta." };
  const dados = { nome, cor: cor(input.cor) };
  const { error } = input.id
    ? await supabaseAdmin.from("accyon_etiquetas").update(dados).eq("id", input.id)
    : await supabaseAdmin
        .from("accyon_etiquetas")
        .insert({ ...dados, ordem: await proximaOrdem("accyon_etiquetas") });
  return fim(error, "saveEtiqueta", "Não foi possível salvar a etiqueta.");
}

// ponytail: ids de etiqueta/campo excluídos ficam órfãos nas leads e o painel os ignora; limpar com SQL se um dia pesar.
export async function deleteEtiqueta(id: string): Promise<Res> {
  await requireAdmin();
  const { error } = await supabaseAdmin.from("accyon_etiquetas").delete().eq("id", id);
  return fim(error, "deleteEtiqueta", "Não foi possível excluir a etiqueta.");
}

/* ---------------- Campos ---------------- */

export async function saveCampo(input: {
  id?: string;
  nome: string;
  tipo: string;
  opcoes: string[];
  no_card: boolean;
}): Promise<Res> {
  await requireAdmin();
  const nome = t(input.nome);
  if (!nome) return { error: "Informe o nome do campo." };
  if (!isTipoCampo(input.tipo)) return { error: "Tipo inválido." };
  const opcoes = temOpcoes(input.tipo)
    ? [...new Set((input.opcoes ?? []).map((o) => t(o, 80)).filter(Boolean))].slice(0, 50)
    : [];
  if (temOpcoes(input.tipo) && opcoes.length === 0)
    return { error: "Esse tipo precisa de pelo menos uma opção." };
  const dados = { nome, tipo: input.tipo, opcoes, no_card: !!input.no_card };
  const { error } = input.id
    ? await supabaseAdmin.from("accyon_campos").update(dados).eq("id", input.id)
    : await supabaseAdmin
        .from("accyon_campos")
        .insert({ ...dados, ordem: await proximaOrdem("accyon_campos") });
  return fim(error, "saveCampo", "Não foi possível salvar o campo.");
}

export async function deleteCampo(id: string): Promise<Res> {
  await requireAdmin();
  const { error } = await supabaseAdmin.from("accyon_campos").delete().eq("id", id);
  return fim(error, "deleteCampo", "Não foi possível excluir o campo.");
}

/* ---------------- Valores na lead ---------------- */

export async function updateLeadEtiquetas(id: string, ids: string[]): Promise<Res> {
  await requireAdmin();
  const { data: validas } = await supabaseAdmin.from("accyon_etiquetas").select("id");
  const ok = new Set((validas ?? []).map((e) => e.id));
  const etiquetas = [...new Set(ids ?? [])].filter((x) => ok.has(x));
  const { error } = await supabaseAdmin.from("accyon_leads").update({ etiquetas }).eq("id", id);
  return fim(error, "updateLeadEtiquetas", "Não foi possível salvar as etiquetas.");
}

/** Valida o valor conforme o tipo do campo. undefined = apagar; null = inválido. */
function normalizar(c: Campo, v: unknown): unknown {
  if (v === undefined || v === null || v === "") return undefined;
  switch (c.tipo) {
    case "texto":
      return t(v, 500) || undefined;
    case "texto_longo":
      return String(v).trim().slice(0, 5000) || undefined;
    case "numero":
    case "valor": {
      const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
      return Number.isFinite(n) ? n : null;
    }
    case "data":
      return /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : null;
    case "lista":
    case "botoes":
      return c.opcoes.includes(String(v)) ? String(v) : null;
    case "multipla": {
      if (!Array.isArray(v)) return null;
      const sel = c.opcoes.filter((o) => v.includes(o));
      return sel.length ? sel : undefined;
    }
    case "sim_nao":
      return typeof v === "boolean" ? v : null;
    case "link": {
      const s = t(v, 500);
      // Só http(s): o valor vira href na ficha.
      return /^https?:\/\/\S+$/i.test(s) ? s : null;
    }
  }
}

export async function updateLeadCampo(
  leadId: string,
  campoId: string,
  valor: unknown,
): Promise<Res & { campos?: Record<string, unknown> }> {
  await requireAdmin();
  const { data: campo } = await supabaseAdmin
    .from("accyon_campos")
    .select("*")
    .eq("id", campoId)
    .maybeSingle();
  if (!campo) return { error: "Campo inexistente." };
  const v = normalizar(campo as Campo, valor);
  if (v === null)
    return { error: campo.tipo === "link" ? "Link precisa começar com http:// ou https://." : "Valor inválido." };

  // ponytail: ler-alterar-gravar no jsonb; dois cliques simultâneos no mesmo lead podem perder um. Trocar por RPC jsonb_set se houver mais usuários.
  const { data: lead } = await supabaseAdmin.from("accyon_leads").select("campos").eq("id", leadId).maybeSingle();
  if (!lead) return { error: "Lead inexistente." };
  const campos = { ...(lead.campos ?? {}) } as Record<string, unknown>;
  if (v === undefined) delete campos[campoId];
  else campos[campoId] = v;
  const { error } = await supabaseAdmin.from("accyon_leads").update({ campos }).eq("id", leadId);
  const r = fim(error, "updateLeadCampo", "Não foi possível salvar o campo.");
  return r.error ? r : { campos };
}

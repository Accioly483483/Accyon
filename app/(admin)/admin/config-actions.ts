"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/require-admin";
import {
  isTipoCampo,
  KANBAN_SITE,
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

/* ---------------- Kanbans ---------------- */

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "") || "etapa";

// Fora do Kanban do site o slug da etapa leva o do Kanban na frente. Assim nenhum
// outro toma o slug "novo", com que as leads do site são gravadas.
const baseEtapa = (kanban: string, nome: string) =>
  kanban === KANBAN_SITE ? slugify(nome) : `${kanban}_${slugify(nome)}`;

function livre(base: string, usados: Set<string>, sep: string) {
  let slug = base;
  for (let i = 2; usados.has(slug); i++) slug = `${base}${sep}${i}`;
  usados.add(slug);
  return slug;
}

const ETAPAS_BASICAS = [
  { nome: "A fazer", cor: "#64748b", tipo: "aberta" },
  { nome: "Em andamento", cor: "#3b82f6", tipo: "aberta" },
  { nome: "Concluído", cor: "#22c55e", tipo: "ganho" },
];

/** Cria o Kanban com etapas básicas ou com cópia das etapas de `copiarDe`. */
export async function createKanban(
  nomeBruto: string,
  copiarDe: string,
): Promise<Res & { slug?: string }> {
  await requireAdmin();
  const nome = t(nomeBruto);
  if (!nome) return { error: "Informe o nome do Kanban." };
  const falha = "Não foi possível criar o Kanban.";

  let modelo = ETAPAS_BASICAS;
  if (copiarDe) {
    const { data, error } = await supabaseAdmin
      .from("accyon_etapas")
      .select("nome, cor, tipo")
      .eq("kanban", String(copiarDe))
      .order("ordem");
    if (error) return fim(error, "createKanban", falha);
    if (!data.length) return { error: "O Kanban escolhido para copiar não tem etapas." };
    modelo = data;
  }

  const { data: existentes, error: erroLer } = await supabaseAdmin.from("accyon_kanbans").select("slug");
  if (erroLer) return fim(erroLer, "createKanban", falha);
  const base = slugify(nome).replace(/_/g, "-");
  const slug = livre(base, new Set(existentes.map((k) => k.slug)), "-");
  const criar = await supabaseAdmin
    .from("accyon_kanbans")
    .insert({ slug, nome, ordem: await proximaOrdem("accyon_kanbans") });
  if (criar.error) return fim(criar.error, "createKanban", falha);

  const usados = new Set<string>();
  const { error } = await supabaseAdmin.from("accyon_etapas").insert(
    modelo.map((e, ordem) => ({
      nome: e.nome,
      cor: e.cor,
      tipo: e.tipo,
      ordem,
      kanban: slug,
      slug: livre(baseEtapa(slug, e.nome), usados, "_"),
    })),
  );
  // Kanban sem etapa não serve: desfaz o que esta mesma chamada criou.
  if (error) await supabaseAdmin.from("accyon_kanbans").delete().eq("slug", slug);
  return { ...fim(error, "createKanban", falha), ...(error ? {} : { slug }) };
}

/** Muda só o nome; o endereço (slug) continua o mesmo. */
export async function renameKanban(slug: string, nomeBruto: string): Promise<Res> {
  await requireAdmin();
  const nome = t(nomeBruto);
  if (!nome) return { error: "Informe o nome do Kanban." };
  const { error } = await supabaseAdmin.from("accyon_kanbans").update({ nome }).eq("slug", String(slug));
  return fim(error, "renameKanban", "Não foi possível renomear o Kanban.");
}

/** Só exclui Kanban vazio. As etapas saem junto (on delete cascade). */
export async function deleteKanban(slugBruto: string): Promise<Res> {
  await requireAdmin();
  const slug = String(slugBruto);
  const falha = "Não foi possível excluir o Kanban.";
  if (slug === KANBAN_SITE) return { error: "Este Kanban recebe as leads do site e não pode ser excluído." };
  const etapas = await supabaseAdmin.from("accyon_etapas").select("slug").eq("kanban", slug);
  if (etapas.error) return fim(etapas.error, "deleteKanban", falha);
  const cards = await supabaseAdmin
    .from("accyon_leads")
    .select("id")
    .in("status", etapas.data.map((e) => e.slug))
    .limit(1);
  if (cards.error) return fim(cards.error, "deleteKanban", falha);
  if (cards.data.length) return { error: "O Kanban ainda tem cards. Mova todos antes de excluir." };
  const { error } = await supabaseAdmin.from("accyon_kanbans").delete().eq("slug", slug);
  return fim(error, "deleteKanban", falha);
}

/* ---------------- Etapas ---------------- */

export async function saveEtapa(input: {
  slug?: string;
  kanban?: string; // obrigatório ao criar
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
  const kanban = String(input.kanban ?? "");
  const { data: dono } = await supabaseAdmin
    .from("accyon_kanbans")
    .select("slug")
    .eq("slug", kanban)
    .maybeSingle();
  if (!dono) return { error: "Kanban inexistente." };
  const base = baseEtapa(kanban, nome);
  const { data: iguais } = await supabaseAdmin
    .from("accyon_etapas")
    .select("slug")
    .like("slug", `${base}%`);
  const slug = livre(base, new Set((iguais ?? []).map((r) => r.slug)), "_");
  const { error } = await supabaseAdmin
    .from("accyon_etapas")
    .insert({ slug, kanban, ...dados, ordem: await proximaOrdem("accyon_etapas") });
  return fim(error, "saveEtapa", "Não foi possível criar a etapa.");
}

/** Exclui a etapa e leva as leads dela para `destino`, do mesmo Kanban. */
export async function deleteEtapa(slug: string, destino: string): Promise<Res> {
  await requireAdmin();
  if (slug === destino) return { error: "Escolha outra etapa para as leads." };
  const { data: etapas } = await supabaseAdmin.from("accyon_etapas").select("slug, kanban");
  const kanbanDe = (s: string) => etapas?.find((e) => e.slug === s)?.kanban;
  if (!kanbanDe(slug) || kanbanDe(slug) !== kanbanDe(destino)) return { error: "Etapa inválida." };
  const mover = await supabaseAdmin.from("accyon_leads").update({ status: destino }).eq("status", slug);
  if (mover.error) return fim(mover.error, "deleteEtapa", "Não foi possível mover as leads.");
  const { error } = await supabaseAdmin.from("accyon_etapas").delete().eq("slug", slug);
  return fim(error, "deleteEtapa", "Não foi possível excluir a etapa.");
}

/* ---------------- Ordem (kanbans, etapas, etiquetas, campos) ---------------- */

const CHAVE = { accyon_kanbans: "slug", accyon_etapas: "slug", accyon_etiquetas: "id", accyon_campos: "id" } as const;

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

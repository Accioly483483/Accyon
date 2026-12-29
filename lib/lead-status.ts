/**
 * Configuração do painel editável pelo usuário (tabelas accyon_etapas,
 * accyon_etiquetas, accyon_campos). Só tipos e funções puras: serve a
 * cliente e servidor. A leitura no banco fica em lib/db-config.ts.
 */
import type { Lead } from "./db-leads";

/** Kanban que recebe as leads do site (status "novo"). Slug fixo, não pode ser excluído. */
export const KANBAN_SITE = "venda-de-sites-accyon";

export interface Kanban {
  slug: string;
  nome: string;
  cadastro: "completo" | "simples"; // simples: o card só exige título
  ordem: number;
}

export type TipoEtapa = "aberta" | "ganho" | "perdido";
export interface Etapa {
  slug: string; // valor gravado em accyon_leads.status
  nome: string;
  cor: string;
  ordem: number;
  tipo: TipoEtapa;
  kanban: string; // slug em accyon_kanbans
}

export interface Etiqueta {
  id: string;
  nome: string;
  cor: string;
  ordem: number;
}

export const TIPOS_CAMPO = [
  { value: "texto", label: "Texto curto" },
  { value: "texto_longo", label: "Texto longo" },
  { value: "numero", label: "Número" },
  { value: "valor", label: "Valor (R$)" },
  { value: "data", label: "Data" },
  { value: "lista", label: "Lista (menu)" },
  { value: "botoes", label: "Botões (escolha única)" },
  { value: "multipla", label: "Caixas (várias escolhas)" },
  { value: "sim_nao", label: "Sim / Não" },
  { value: "link", label: "Link" },
] as const;
export type TipoCampo = (typeof TIPOS_CAMPO)[number]["value"];
export const isTipoCampo = (s: string): s is TipoCampo =>
  TIPOS_CAMPO.some((t) => t.value === s);
export const temOpcoes = (t: TipoCampo) => t === "lista" || t === "botoes" || t === "multipla";

export interface Campo {
  id: string;
  nome: string;
  tipo: TipoCampo;
  opcoes: string[];
  no_card: boolean;
  ordem: number;
}

export interface PainelConfig {
  kanbans: Kanban[];
  etapas: Etapa[];
  etiquetas: Etiqueta[];
  campos: Campo[];
}

export const TIPOS_ETAPA: { value: TipoEtapa; label: string }[] = [
  { value: "aberta", label: "Em andamento" },
  { value: "ganho", label: "Ganho" },
  { value: "perdido", label: "Perdido" },
];

/** Etapa da lead, entre as de todos os Kanbans; status desconhecido (legado ou
 *  etapa apagada) cai na primeira do Kanban do site. */
export const etapaDe = (etapas: Etapa[], status: string): Etapa | undefined =>
  etapas.find((e) => e.slug === status) ?? etapas.find((e) => e.kanban === KANBAN_SITE);

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const fmtBRL = (n: number) => brl.format(n);

/** Valor de um campo pronto para leitura; "" quando vazio. */
export function fmtCampo(c: Campo, v: unknown): string {
  if (v === undefined || v === null || v === "") return "";
  switch (c.tipo) {
    case "valor":
      return typeof v === "number" ? fmtBRL(v) : "";
    case "numero":
      return typeof v === "number" ? v.toLocaleString("pt-BR") : "";
    case "data":
      return /^\d{4}-\d{2}-\d{2}$/.test(String(v))
        ? String(v).split("-").reverse().join("/")
        : "";
    case "sim_nao":
      return v === true ? "Sim" : v === false ? "Não" : "";
    case "multipla":
      return Array.isArray(v) ? v.join(", ") : "";
    default:
      return String(v);
  }
}

/** Soma dos campos do tipo "valor" de uma lead (R$ do negócio). */
export const valorDaLead = (l: Lead, campos: Campo[]) =>
  campos
    .filter((c) => c.tipo === "valor")
    .reduce((s, c) => {
      const v = (l.campos ?? {})[c.id];
      return s + (typeof v === "number" ? v : 0);
    }, 0);

/** Resposta curta da prospecção: "Nutrição (esportiva, ...)" vira "Nutrição". */
export const respostaCurta = (l: Lead, k: string) =>
  String((l.respostas ?? {})[k] ?? "").replace(/\s*\(.*$/, "").trim();

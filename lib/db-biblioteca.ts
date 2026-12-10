import { supabaseAdmin } from "./supabase";

export interface Padrao {
  codigo: string;
  nome: string;
  categoria: string;
  tickets: string[];
  paginas: string[];
  conteudo: string;
  demo: string | null;
  updated_at: string;
}

/** Card da galeria: tudo derivado do que já está gravado (sem coluna nova). */
export interface CardPadrao {
  codigo: string;
  nome: string; // sem o sufixo de alerta
  categoria: string;
  tickets: string[];
  origem: string; // site de origem, ex.: "Arquivoz"
  site: string; // chave do filtro, ex.: "arquivoz"
  esforco: "baixo" | "médio" | "alto" | null;
  quandoUsar: string;
  alerta: "ressalva" | "nao-recomendado" | null;
  temDemo: boolean;
}

// Ordem em que se monta uma página (categorias fora da lista vão para o fim).
export const ORDEM_CATEGORIAS = [
  "Hero", "Navegação", "Motion", "Copy", "Componente", "Prova", "Oferta", "Urgência", "Garantia", "FAQ", "CTA", "Rastreio",
];

/** "https://www.arquivoz.olimpy.ai/x" -> "arquivoz" */
export function siteDe(url: string | undefined): string {
  if (!url) return "sem-origem";
  try {
    return new URL(url).hostname.replace(/^www\./, "").split(".")[0];
  } catch {
    return "sem-origem";
  }
}
export const rotuloSite = (s: string) => (s === "sem-origem" ? "Sem origem" : s.charAt(0).toUpperCase() + s.slice(1));

const campo = (md: string, nome: string) =>
  md.split("\n").find((l) => l.startsWith(`- ${nome}:`))?.split(":").slice(1).join(":").trim() ?? "";

function toCard(p: Omit<Padrao, "demo">, temDemo: boolean): CardPadrao {
  const site = siteDe(p.paginas[0]);
  const esf = campo(p.conteudo, "Esforço").toLowerCase();
  const nomeUp = p.nome.toUpperCase();
  return {
    codigo: p.codigo,
    nome: p.nome.replace(/\s*\((com ressalva|NÃO RECOMENDADO)\)\s*$/i, ""),
    categoria: p.categoria,
    tickets: p.tickets,
    origem: rotuloSite(site),
    site,
    esforco: esf.startsWith("baixo") ? "baixo" : esf.startsWith("médio") ? "médio" : esf.startsWith("alto") ? "alto" : null,
    quandoUsar: campo(p.conteudo, "Quando usar"),
    alerta: nomeUp.includes("NÃO RECOMENDADO") ? "nao-recomendado" : nomeUp.includes("RESSALVA") ? "ressalva" : null,
    temDemo,
  };
}

export async function listPadroes() {
  const { data, error } = await supabaseAdmin
    .from("accyon_biblioteca")
    .select("codigo,nome,categoria,tickets,paginas,conteudo,updated_at")
    .order("codigo");
  // Só os códigos com demo (sem trazer o HTML).
  const { data: demos } = await supabaseAdmin.from("accyon_biblioteca").select("codigo").not("demo", "is", null);
  const comDemo = new Set((demos ?? []).map((d) => d.codigo as string));
  const cards = ((data ?? []) as Omit<Padrao, "demo">[]).map((p) => toCard(p, comDemo.has(p.codigo)));
  return { cards, error };
}

export async function getPadrao(codigo: string) {
  const { data, error } = await supabaseAdmin
    .from("accyon_biblioteca")
    .select("*")
    .eq("codigo", codigo)
    .maybeSingle();
  return { padrao: data as Padrao | null, error };
}

/** Só o HTML do demo (rota de miniatura da galeria). */
export async function getDemo(codigo: string) {
  const { data } = await supabaseAdmin.from("accyon_biblioteca").select("demo").eq("codigo", codigo).maybeSingle();
  return (data?.demo as string | null) ?? null;
}

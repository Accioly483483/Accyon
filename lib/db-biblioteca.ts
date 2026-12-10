import { supabaseAdmin } from "./supabase";

export interface Padrao {
  codigo: string;
  nome: string;
  categoria: string;
  tickets: string[];
  paginas: string[];
  conteudo: string;
  updated_at: string;
}

const RESUMO = "codigo,nome,categoria,tickets,paginas,updated_at";

export async function listPadroes() {
  const { data, error } = await supabaseAdmin
    .from("accyon_biblioteca")
    .select(RESUMO)
    .order("codigo");
  return { padroes: (data ?? []) as Omit<Padrao, "conteudo">[], error };
}

export async function getPadrao(codigo: string) {
  const { data, error } = await supabaseAdmin
    .from("accyon_biblioteca")
    .select("*")
    .eq("codigo", codigo)
    .maybeSingle();
  return { padrao: data as Padrao | null, error };
}

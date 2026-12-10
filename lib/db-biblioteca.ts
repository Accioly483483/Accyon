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

const RESUMO = "codigo,nome,categoria,tickets,paginas,updated_at";

export async function listPadroes() {
  const { data, error } = await supabaseAdmin
    .from("accyon_biblioteca")
    .select(RESUMO)
    .order("codigo");
  // Só os códigos com demo (sem trazer o HTML) para marcar no índice.
  const { data: demos } = await supabaseAdmin.from("accyon_biblioteca").select("codigo").not("demo", "is", null);
  return {
    padroes: (data ?? []) as Omit<Padrao, "conteudo" | "demo">[],
    comDemo: new Set((demos ?? []).map((d) => d.codigo as string)),
    error,
  };
}

export async function getPadrao(codigo: string) {
  const { data, error } = await supabaseAdmin
    .from("accyon_biblioteca")
    .select("*")
    .eq("codigo", codigo)
    .maybeSingle();
  return { padrao: data as Padrao | null, error };
}

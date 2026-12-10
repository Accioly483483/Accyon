// Grava entradas da biblioteca (accyon_biblioteca) a partir de um markdown no formato:
//
//   ### [HERO-001] Nome do padrão
//   - Categoria: Hero
//   - Visto em: https://exemplo.com · hero · 2026-12-09
//   - Quando usar: ... ticket 300 / 600 / 1.000 ...
//   ...corpo livre até o próximo "### [".
//
// Uso: node --env-file=.env.local scripts/biblioteca-upsert.mjs caminho/arquivo.md [--dry]
// Cumulativo: código existente tem o conteúdo substituído e as URLs somadas às antigas (nunca removidas).
// Demo: se existir demos/<CODIGO>.html ao lado do .md, vai para a coluna demo (o arquivo é a fonte; sem arquivo = null).
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const [file, flag] = process.argv.slice(2);
if (!file) throw new Error("Informe o arquivo .md");
const dry = flag === "--dry";

export function parse(md) {
  const blocks = md.replace(/\r/g, "").split(/^(?=### \[[A-Z]+-\d{3}\])/m).filter((b) => b.startsWith("### ["));
  return blocks.map((b) => {
    const [head, ...rest] = b.trimEnd().split("\n");
    const [, codigo, nome] = head.match(/^### \[([A-Z]+-\d{3})\]\s+(.+)$/);
    const campo = (nome) => rest.find((l) => l.startsWith(`- ${nome}:`))?.split(":").slice(1).join(":").trim() ?? "";
    const categoria = campo("Categoria");
    if (!categoria) throw new Error(`${codigo}: falta "- Categoria:"`);
    // URLs do campo "Visto em" (linha principal + sub-itens recuados)
    const i = rest.findIndex((l) => l.startsWith("- Visto em:"));
    const visto = [];
    for (let j = i; i >= 0 && j < rest.length && (j === i || /^\s+/.test(rest[j])); j++) visto.push(rest[j]);
    const paginas = [...new Set(visto.join(" ").match(/https?:\/\/[^\s·|)]+/g) ?? [])];
    const usar = campo("Quando usar") + " " + campo("Ticket");
    const tickets = ["300", "600", "1000"].filter((t) => usar.replace(/1\.000/g, "1000").includes(t));
    return { codigo, nome: nome.trim(), categoria, tickets, paginas, conteudo: rest.join("\n").trim() };
  });
}

const demoDir = join(dirname(file), "demos");
const entradas = parse(readFileSync(file, "utf8")).map((e) => {
  const f = join(demoDir, `${e.codigo}.html`);
  return { ...e, demo: existsSync(f) ? readFileSync(f, "utf8") : null };
});
console.log(`${entradas.length} entradas:`, entradas.map((e) => `${e.codigo} (${e.categoria}, ${e.tickets.join("/") || "-"}, ${e.paginas.length} pág.${e.demo ? ", demo" : ""})`).join("; "));
if (dry) process.exit(0);

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const { data: antigas, error: e1 } = await sb
  .from("accyon_biblioteca")
  .select("codigo,paginas")
  .in("codigo", entradas.map((e) => e.codigo));
if (e1) throw e1;
const rows = entradas.map((e) => {
  const old = antigas.find((a) => a.codigo === e.codigo)?.paginas ?? [];
  return { ...e, paginas: [...new Set([...old, ...e.paginas])], updated_at: new Date().toISOString() };
});
const { error } = await sb.from("accyon_biblioteca").upsert(rows, { onConflict: "codigo" });
if (error) throw error;
console.log("Gravado.");

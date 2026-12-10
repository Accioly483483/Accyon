import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { listPadroes } from "@/lib/db-biblioteca";

export const dynamic = "force-dynamic";

// Filtro por categoria via ?cat= (server, sem JS no cliente).
export default async function BibliotecaPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  await requireAdmin();
  const { cat } = await searchParams;
  const { padroes, comDemo, error } = await listPadroes();
  const categorias = [...new Set(padroes.map((p) => p.categoria))].sort();
  const rows = cat ? padroes.filter((p) => p.categoria === cat) : padroes;

  const chip = (ativo: boolean) =>
    `rounded-full border px-3 py-1 text-[0.78rem] transition-colors ${
      ativo
        ? "border-[var(--ink)] bg-[var(--surface-3)] text-[var(--ink)]"
        : "border-[var(--line-2)] text-[var(--ink-2)] hover:text-[var(--ink)]"
    }`;

  return (
    <>
      <h1 className="text-[1.4rem] font-bold tracking-[-0.01em] text-[var(--ink)]">
        Biblioteca
      </h1>
      <p className="mt-1 text-[0.85rem] text-[var(--ink-2)]">
        Padrões de páginas de referência: visual, motion, copy e oferta.
      </p>

      {error ? (
        <p className="mt-8 rounded-[10px] bg-[var(--danger-bg)] px-4 py-3 text-[0.85rem] text-[var(--danger)]">
          Não foi possível carregar a biblioteca: {error.message}
        </p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/admin/biblioteca" className={chip(!cat)}>
              Todas ({padroes.length})
            </Link>
            {categorias.map((c) => (
              <Link key={c} href={`/admin/biblioteca?cat=${encodeURIComponent(c)}`} className={chip(cat === c)}>
                {c} ({padroes.filter((p) => p.categoria === c).length})
              </Link>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto rounded-[12px] border border-[var(--line)]">
            <table className="w-full border-collapse text-[0.82rem]">
              <thead>
                <tr className="border-b border-[var(--line-2)] text-left text-[var(--ink-2)]">
                  <th className="px-3 py-2.5 font-medium">Código</th>
                  <th className="px-3 py-2.5 font-medium">Nome</th>
                  <th className="px-3 py-2.5 font-medium">Categoria</th>
                  <th className="px-3 py-2.5 font-medium">Ticket</th>
                  <th className="px-3 py-2.5 font-medium">Páginas</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-10 text-center text-[var(--ink-2)]">
                      Nenhum padrão ainda.
                    </td>
                  </tr>
                )}
                {rows.map((p) => (
                  <tr key={p.codigo} className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--surface-2)]">
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[var(--ink-2)]">{p.codigo}</td>
                    <td className="px-3 py-2.5 font-medium text-[var(--ink)]">
                      <Link href={`/admin/biblioteca/${encodeURIComponent(p.codigo)}`} className="hover:underline">
                        {p.nome}
                      </Link>
                      {comDemo.has(p.codigo) && (
                        <span className="ml-2 rounded-full border border-[var(--line-2)] px-2 py-0.5 font-mono text-[0.68rem] text-[var(--ink-2)]">
                          ▶ demo
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--ink-2)]">{p.categoria}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-[var(--ink-2)]">
                      {p.tickets.map((t) => `R$ ${t}`).join(" · ") || "—"}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--ink-2)]">{p.paginas.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

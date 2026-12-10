import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { listPadroes, ORDEM_CATEGORIAS, type CardPadrao } from "@/lib/db-biblioteca";
import { DemoThumb } from "@/components/admin/DemoThumb";

export const dynamic = "force-dynamic";

type Filtros = { site?: string; t?: string; demo?: string };

// Galeria: demos rodando nos cards, agrupados por categoria na ordem de montagem de uma página.
// Filtros via query string (server, sem estado no cliente): ?site= &t= &demo=1
export default async function BibliotecaPage({ searchParams }: { searchParams: Promise<Filtros> }) {
  await requireAdmin();
  const f = await searchParams;
  const { cards, error } = await listPadroes();

  const analises = cards.filter((c) => c.categoria === "Análise");
  const padroes = cards.filter((c) => c.categoria !== "Análise");
  const sites = [...new Set(padroes.map((c) => c.site))].sort();

  const visiveis = padroes.filter(
    (c) => (!f.site || c.site === f.site) && (!f.t || c.tickets.includes(f.t)) && (!f.demo || c.temDemo),
  );
  const pos = (cat: string) => (ORDEM_CATEGORIAS.indexOf(cat) + 1 || 99);
  const grupos = [...new Set(visiveis.map((c) => c.categoria))].sort((a, b) => pos(a) - pos(b) || a.localeCompare(b));

  // Link que troca um filtro e mantém os outros.
  const href = (troca: Partial<Filtros>) => {
    const q = new URLSearchParams();
    const m = { ...f, ...troca };
    (Object.keys(m) as (keyof Filtros)[]).forEach((k) => m[k] && q.set(k, m[k]!));
    const s = q.toString();
    return `/admin/biblioteca${s ? `?${s}` : ""}`;
  };

  const chip = (ativo: boolean) =>
    `rounded-full border px-3 py-1 text-[0.78rem] transition-colors ${
      ativo
        ? "border-[var(--ink)] bg-[var(--surface-3)] text-[var(--ink)]"
        : "border-[var(--line-2)] text-[var(--ink-2)] hover:text-[var(--ink)]"
    }`;
  const rot = "w-14 shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-[var(--ink-2)]";

  return (
    <>
      <h1 className="text-[1.4rem] font-bold tracking-[-0.01em] text-[var(--ink)]">Biblioteca</h1>
      <p className="mt-1 text-[0.85rem] text-[var(--ink-2)]">
        Padrões de páginas de referência, com demo ao vivo. Agrupados na ordem em que se monta uma página.
      </p>

      {error ? (
        <p className="mt-8 rounded-[10px] bg-[var(--danger-bg)] px-4 py-3 text-[0.85rem] text-[var(--danger)]">
          Não foi possível carregar a biblioteca: {error.message}
        </p>
      ) : (
        <>
          {/* Sites analisados */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {sites.map((s) => {
              const doSite = padroes.filter((c) => c.site === s);
              const ficha = analises.find((a) => a.site === s);
              return (
                <div key={s} className={`rounded-[12px] border p-4 ${f.site === s ? "border-[var(--ink)]" : "border-[var(--line)]"}`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <Link href={href({ site: f.site === s ? undefined : s })} className="text-[1rem] font-semibold text-[var(--ink)] hover:underline">
                      {doSite[0].origem}
                    </Link>
                    <span className="font-mono text-[0.72rem] text-[var(--ink-2)]">
                      {doSite.length} padrões · {doSite.filter((c) => c.temDemo).length} demos
                    </span>
                  </div>
                  {ficha && (
                    <Link href={`/admin/biblioteca/${encodeURIComponent(ficha.codigo)}`} className="mt-2 inline-block text-[0.8rem] text-[var(--ink-2)] hover:text-[var(--ink)]">
                      Ficha, mapa e tokens →
                    </Link>
                  )}
                </div>
              );
            })}
          </div>

          {/* Filtros */}
          <div className="mt-6 grid gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={rot}>Site</span>
              <Link href={href({ site: undefined })} className={chip(!f.site)}>Todos</Link>
              {sites.map((s) => (
                <Link key={s} href={href({ site: s })} className={chip(f.site === s)}>
                  {padroes.find((c) => c.site === s)!.origem}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={rot}>Ticket</span>
              <Link href={href({ t: undefined })} className={chip(!f.t)}>Todos</Link>
              {["300", "600", "1000"].map((t) => (
                <Link key={t} href={href({ t })} className={chip(f.t === t)}>R$ {t === "1000" ? "1.000" : t}</Link>
              ))}
              <Link href={href({ demo: f.demo ? undefined : "1" })} className={`${chip(!!f.demo)} ml-2`}>▶ Só com demo</Link>
            </div>
            <nav className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className={rot}>Ir para</span>
              {grupos.map((g) => (
                <a key={g} href={`#${encodeURIComponent(g)}`} className="text-[0.8rem] text-[var(--ink-2)] hover:text-[var(--ink)]">
                  {g} <span className="font-mono text-[0.7rem]">{visiveis.filter((c) => c.categoria === g).length}</span>
                </a>
              ))}
            </nav>
          </div>

          {visiveis.length === 0 && <p className="mt-10 text-center text-[0.85rem] text-[var(--ink-2)]">Nenhum padrão com esses filtros.</p>}

          {grupos.map((g) => (
            <section key={g} id={encodeURIComponent(g)} className="mt-10 scroll-mt-6">
              <h2 className="mb-3 flex items-baseline gap-2 text-[1.05rem] font-semibold text-[var(--ink)]">
                {g}
                <span className="font-mono text-[0.72rem] font-normal text-[var(--ink-2)]">{visiveis.filter((c) => c.categoria === g).length}</span>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visiveis.filter((c) => c.categoria === g).map((c) => <Card key={c.codigo} c={c} />)}
              </div>
            </section>
          ))}
        </>
      )}
    </>
  );
}

const ESFORCO = { baixo: "Esforço baixo", médio: "Esforço médio", alto: "Esforço alto" } as const;

function Card({ c }: { c: CardPadrao }) {
  const url = `/admin/biblioteca/${encodeURIComponent(c.codigo)}`;
  const tag = "rounded-full border border-[var(--line-2)] px-2 py-0.5 text-[0.7rem] text-[var(--ink-2)]";
  return (
    <article className="relative overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--surface-2)] transition-colors hover:border-[var(--line-2)]">
      {c.temDemo ? (
        <DemoThumb src={`${url}/demo#vitrine`} titulo={c.nome} />
      ) : (
        <div className="grid aspect-video place-content-center bg-[var(--surface-3)] px-6 text-center font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[var(--ink-2)]">
          Sem demo · padrão de {c.categoria.toLowerCase()}
        </div>
      )}
      <div className="grid gap-2 p-4">
        <p className="font-mono text-[0.7rem] text-[var(--ink-2)]">{c.codigo}</p>
        <h3 className="text-[0.95rem] font-semibold leading-snug text-[var(--ink)]">
          {/* o link cobre o card inteiro */}
          <Link href={url} className="after:absolute after:inset-0">
            {c.origem} · {c.nome}
          </Link>
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {c.alerta === "nao-recomendado" && (
            <span className="rounded-full bg-[var(--danger-bg)] px-2 py-0.5 text-[0.7rem] text-[var(--danger)]">⛔ Não recomendado</span>
          )}
          {c.alerta === "ressalva" && (
            <span className="rounded-full border border-[#d6a65c66] px-2 py-0.5 text-[0.7rem] text-[#c9953f]">⚠ Com ressalva</span>
          )}
          {c.esforco && <span className={tag}>{ESFORCO[c.esforco]}</span>}
          {c.tickets.map((t) => (
            <span key={t} className={tag}>R$ {t === "1000" ? "1.000" : t}</span>
          ))}
        </div>
        {c.quandoUsar && <p className="line-clamp-2 text-[0.8rem] leading-snug text-[var(--ink-2)]">Usar: {c.quandoUsar}</p>}
      </div>
    </article>
  );
}

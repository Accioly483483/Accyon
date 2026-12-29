import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { listLeads, type Lead } from "@/lib/db-leads";
import { getConfig } from "@/lib/db-config";
import { supabaseAdmin } from "@/lib/supabase";
import {
  etapaDe,
  fmtBRL,
  KANBAN_SITE,
  respostaCurta,
  valorDaLead,
  type Campo,
} from "@/lib/lead-status";

export const dynamic = "force-dynamic";

const PERIODOS = [
  { v: "7", label: "7 dias", dias: 7 },
  { v: "30", label: "30 dias", dias: 30 },
  { v: "90", label: "90 dias", dias: 90 },
  { v: "tudo", label: "Tudo", dias: 0 },
] as const;

const DIA = 864e5;
const nf = (n: number) => n.toLocaleString("pt-BR");
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");

/** Contagem por chave, maiores primeiro; o que passar de `max` vira "Outros". */
function contar(itens: string[], max = 8) {
  const m = new Map<string, number>();
  itens.forEach((k) => m.set(k || "Não informado", (m.get(k || "Não informado") ?? 0) + 1));
  const lista = [...m].sort((a, b) => b[1] - a[1]);
  if (lista.length <= max) return lista;
  const outros = lista.slice(max - 1).reduce((s, [, n]) => s + n, 0);
  return [...lista.slice(0, max - 1), ["Outros", outros] as [string, number]];
}

/** Leads por dia (até 30 dias), semana (90) ou mês (tudo). */
function serie(leads: Lead[], dias: number) {
  const agora = new Date();
  const fmtDia = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  if (dias && dias <= 30) {
    const out: [string, number][] = [];
    for (let i = dias - 1; i >= 0; i--) {
      const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - i);
      const k = d.toDateString();
      out.push([fmtDia(d), leads.filter((l) => new Date(l.created_at).toDateString() === k).length]);
    }
    return { unidade: "dia", pontos: out };
  }
  if (dias) {
    const out: [string, number][] = [];
    for (let i = Math.ceil(dias / 7) - 1; i >= 0; i--) {
      const fim = agora.getTime() - i * 7 * DIA;
      const ini = fim - 7 * DIA;
      out.push([
        `sem. ${fmtDia(new Date(ini + DIA))}`,
        leads.filter((l) => {
          const t = new Date(l.created_at).getTime();
          return t > ini && t <= fim;
        }).length,
      ]);
    }
    return { unidade: "semana", pontos: out };
  }
  const mes = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const primeiro = leads.length ? new Date(leads[leads.length - 1].created_at) : agora;
  const out: [string, number][] = [];
  for (let d = new Date(primeiro.getFullYear(), primeiro.getMonth(), 1); d <= agora; d.setMonth(d.getMonth() + 1)) {
    const k = mes(d);
    out.push([
      d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }),
      leads.filter((l) => mes(new Date(l.created_at)) === k).length,
    ]);
  }
  return { unidade: "mês", pontos: out };
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ p?: string; k?: string }>;
}) {
  await requireAdmin();
  const { p = "30", k } = await searchParams;
  const periodo = PERIODOS.find((x) => x.v === p) ?? PERIODOS[1];
  const [{ leads: geral, error }, config, bib] = await Promise.all([
    listLeads(),
    getConfig(),
    supabaseAdmin.from("accyon_biblioteca").select("categoria"),
  ]);
  const { kanbans, etapas, etiquetas, campos } = config;
  // Um Kanban por vez: somar funis diferentes distorceria conversão e valores.
  const kanban = kanbans.find((x) => x.slug === k)?.slug ?? KANBAN_SITE;
  const todas = geral.filter((l) => etapaDe(etapas, l.status)?.kanban === kanban);

  const desde = periodo.dias ? Date.now() - periodo.dias * DIA : 0;
  const leads = todas.filter((l) => new Date(l.created_at).getTime() >= desde);
  const tipoDe = (l: Lead) => etapaDe(etapas, l.status)?.tipo ?? "aberta";
  const ganhas = leads.filter((l) => tipoDe(l) === "ganho");
  const perdidas = leads.filter((l) => tipoDe(l) === "perdido");
  const abertas = leads.filter((l) => tipoDe(l) === "aberta");
  const temValor = campos.some((c) => c.tipo === "valor");
  const soma = (ls: Lead[]) => ls.reduce((s, l) => s + valorDaLead(l, campos), 0);

  const funil = etapas.filter((e) => e.kanban === kanban).map((e) => {
    const ls = leads.filter((l) => etapaDe(etapas, l.status)?.slug === e.slug);
    return { nome: e.nome, cor: e.cor, n: ls.length, valor: soma(ls) };
  });
  const tempo = serie(leads, periodo.dias);
  const escolhas = campos.filter((c) => ["lista", "botoes", "multipla", "sim_nao"].includes(c.tipo));
  const valoresDe = (c: Campo) =>
    leads.flatMap((l) => {
      const v = (l.campos ?? {})[c.id];
      if (c.tipo === "sim_nao") return typeof v === "boolean" ? [v ? "Sim" : "Não"] : [];
      if (Array.isArray(v)) return v.map(String);
      return v ? [String(v)] : [];
    });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[1.4rem] font-bold tracking-[-0.01em] text-[var(--ink)]">Dashboard</h1>
          <p className="mt-1 text-[0.85rem] text-[var(--ink-2)]">
            Relatório do Kanban escolhido, com o que foi criado no período.
          </p>
        </div>
        <nav aria-label="Período" className="flex gap-1 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-1">
          {PERIODOS.map((x) => (
            <Link
              key={x.v}
              href={`/admin/dashboard?p=${x.v}&k=${kanban}`}
              aria-current={x.v === periodo.v ? "page" : undefined}
              className={`rounded-[7px] px-3 py-1.5 text-[0.78rem] ${
                x.v === periodo.v
                  ? "bg-[var(--surface-3)] font-medium text-[var(--ink)]"
                  : "text-[var(--ink-2)] hover:text-[var(--ink)]"
              }`}
            >
              {x.label}
            </Link>
          ))}
        </nav>
      </div>

      {kanbans.length > 1 && (
        <nav aria-label="Kanban" className="mt-4 flex flex-wrap gap-1.5">
          {kanbans.map((x) => (
            <Link
              key={x.slug}
              href={`/admin/dashboard?p=${periodo.v}&k=${x.slug}`}
              aria-current={x.slug === kanban ? "page" : undefined}
              className={`rounded-full border px-3 py-1.5 text-[0.78rem] ${
                x.slug === kanban
                  ? "border-[var(--sinal)] font-medium text-[var(--ink)]"
                  : "border-[var(--line-2)] text-[var(--ink-2)] hover:text-[var(--ink)]"
              }`}
            >
              {x.nome}
            </Link>
          ))}
        </nav>
      )}

      {error && (
        <p className="mt-6 rounded-[10px] bg-[var(--danger-bg)] px-4 py-3 text-[0.85rem] text-[var(--danger)]">
          Não foi possível carregar as leads: {error.message}
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Tile label="Leads no período" valor={nf(leads.length)} nota={periodo.dias ? `${nf(todas.length)} no total` : undefined} />
        <Tile label="Em andamento" valor={nf(abertas.length)} nota={temValor ? fmtBRL(soma(abertas)) : undefined} />
        <Tile label="Ganhas" valor={nf(ganhas.length)} nota={temValor ? fmtBRL(soma(ganhas)) : undefined} />
        <Tile label="Perdidas" valor={nf(perdidas.length)} nota={temValor ? fmtBRL(soma(perdidas)) : undefined} />
        <Tile label="Conversão" valor={pct(ganhas.length, ganhas.length + perdidas.length)} nota="ganhas ÷ (ganhas + perdidas)" />
        <Tile
          label="Ticket médio"
          valor={temValor && ganhas.length ? fmtBRL(soma(ganhas) / ganhas.length) : "—"}
          nota={temValor ? "das ganhas" : "crie um campo Valor (R$)"}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card titulo="Funil por etapa">
          <Barras
            itens={funil.map((f) => ({
              nome: f.nome,
              n: f.n,
              cor: f.cor,
              extra: temValor && f.valor ? fmtBRL(f.valor) : undefined,
            }))}
          />
        </Card>
        <Card titulo={`Leads por ${tempo.unidade}`}>
          <Colunas pontos={tempo.pontos} />
        </Card>
        <Card titulo="Por origem">
          <Barras itens={contar(leads.map((l) => l.form_slug)).map(([nome, n]) => ({ nome, n }))} />
        </Card>
        <Card titulo="Por etiqueta">
          {etiquetas.length ? (
            <Barras
              itens={etiquetas
                .map((e) => ({ nome: e.nome, cor: e.cor, n: leads.filter((l) => l.etiquetas?.includes(e.id)).length }))
                .sort((a, b) => b.n - a.n)}
            />
          ) : (
            <Vazio texto="Nenhuma etiqueta criada (Configurações)." />
          )}
        </Card>
        <Card titulo="Por nicho">
          <Barras itens={contar(leads.map((l) => respostaCurta(l, "Nicho"))).map(([nome, n]) => ({ nome, n }))} />
        </Card>
        <Card titulo="Por cidade">
          <Barras itens={contar(leads.map((l) => respostaCurta(l, "Cidade"))).map(([nome, n]) => ({ nome, n }))} />
        </Card>
        {escolhas.map((c) => (
          <Card key={c.id} titulo={`Campo: ${c.nome}`}>
            <Barras itens={contar(valoresDe(c)).map(([nome, n]) => ({ nome, n }))} />
          </Card>
        ))}
        <Card titulo="Biblioteca: padrões por categoria">
          <Barras itens={contar((bib.data ?? []).map((r) => String(r.categoria ?? "")), 12).map(([nome, n]) => ({ nome, n }))} />
          <p className="mt-2 text-[0.72rem] text-[var(--ink-3)]">{nf(bib.data?.length ?? 0)} registros, sem filtro de período.</p>
        </Card>
      </div>
    </>
  );
}

function Tile({ label, valor, nota }: { label: string; valor: string; nota?: string }) {
  return (
    <div className="rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
      <p className="text-[0.72rem] font-medium uppercase tracking-wide text-[var(--ink-3)]">{label}</p>
      <p className="mt-1 text-[1.5rem] font-semibold tracking-[-0.01em] text-[var(--ink)]">{valor}</p>
      {nota && <p className="truncate text-[0.72rem] text-[var(--ink-2)]">{nota}</p>}
    </div>
  );
}

function Card({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-4">
      <h2 className="mb-3 text-[0.78rem] font-semibold uppercase tracking-wide text-[var(--ink-2)]">{titulo}</h2>
      {children}
    </section>
  );
}

const Vazio = ({ texto = "Sem dados no período." }: { texto?: string }) => (
  <p className="text-[0.8rem] text-[var(--ink-3)]">{texto}</p>
);

/** Barras horizontais: nome e número em texto, barra só reforça (cor nunca é a única pista). */
function Barras({ itens }: { itens: { nome: string; n: number; cor?: string; extra?: string }[] }) {
  const max = Math.max(...itens.map((i) => i.n), 0);
  if (!max) return <Vazio />;
  return (
    <ul className="space-y-2">
      {itens.map((i) => (
        <li key={i.nome} title={`${i.nome}: ${nf(i.n)}${i.extra ? ` · ${i.extra}` : ""}`}>
          <div className="flex justify-between gap-2 text-[0.8rem]">
            <span className="truncate text-[var(--ink)]">{i.nome}</span>
            <span className="shrink-0 text-[var(--ink-2)]">
              {i.extra && <span className="mr-2 text-[var(--ink-3)]">{i.extra}</span>}
              {nf(i.n)}
            </span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-[var(--surface-3)]">
            <div
              className="h-full rounded-full"
              style={{ width: `${(i.n / max) * 100}%`, background: i.cor ?? "var(--sinal)", minWidth: i.n ? 4 : 0 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Colunas no tempo, uma série, uma cor. Total e pico em texto. */
function Colunas({ pontos }: { pontos: [string, number][] }) {
  const max = Math.max(...pontos.map(([, n]) => n), 0);
  if (!max) return <Vazio />;
  return (
    <>
      <div className="flex h-36 items-end gap-[2px] border-b border-[var(--line-2)]">
        {pontos.map(([k, n]) => (
          <div key={k} title={`${k}: ${nf(n)}`} className="group flex h-full flex-1 items-end hover:bg-[var(--surface-2)]">
            <div
              className="w-full rounded-t-[4px] bg-[var(--sinal)] group-hover:opacity-80"
              style={{ height: `${(n / max) * 100}%`, minHeight: n ? 2 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[0.7rem] text-[var(--ink-3)]">
        <span>{pontos[0][0]}</span>
        <span>pico {nf(max)}</span>
        <span>{pontos[pontos.length - 1][0]}</span>
      </div>
    </>
  );
}

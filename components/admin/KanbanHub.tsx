"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import { createKanban, deleteKanban, renameKanban, reordenar } from "@/app/(admin)/admin/config-actions";
import { fmtBRL, KANBAN_SITE, type Kanban } from "@/lib/lead-status";

type Resumo = Kanban & {
  cards: number;
  valor: number;
  etapas: { slug: string; nome: string; cor: string; n: number }[];
};

const campo =
  "w-full rounded-[8px] border border-[var(--line-2)] bg-[var(--surface)] px-3 py-2 text-[0.85rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]";
const primario =
  "rounded-[8px] bg-[var(--sinal)] px-3 py-2 text-[0.78rem] font-medium text-[var(--sinal-fg)] hover:opacity-90 disabled:opacity-50";
const secundario =
  "rounded-[8px] border border-[var(--line-2)] px-2.5 py-2 text-[0.78rem] text-[var(--ink-2)] hover:text-[var(--ink)] disabled:opacity-40";
const cartao = "rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-4";
const plural = (n: number, s: string) => `${n.toLocaleString("pt-BR")} ${s}${n === 1 ? "" : "s"}`;

export function KanbanHub({ kanbans }: { kanbans: Resumo[] }) {
  const [criando, setCriando] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[1.4rem] font-bold tracking-[-0.01em] text-[var(--ink)]">Kanbans</h1>
          <p className="mt-1 text-[0.85rem] text-[var(--ink-2)]">
            Um quadro para cada processo. Clique para abrir.
          </p>
        </div>
        <button
          onClick={() => setCriando(!criando)}
          aria-expanded={criando}
          className={`${primario} flex items-center gap-1.5`}
        >
          <Plus size={14} /> Novo Kanban
        </button>
      </div>

      <div className="mt-6 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {criando && <NovoKanban kanbans={kanbans} onFechar={() => setCriando(false)} />}
        {kanbans.map((k, i) => (
          <section key={k.slug} aria-label={k.nome} className={`${cartao} relative transition-colors hover:border-[var(--sinal)]`}>
            <div className="flex items-start justify-between gap-2">
              <h2 className="min-w-0 break-words text-[1rem] font-semibold text-[var(--ink)]">
                {/* after:inset-0 deixa o cartão inteiro clicável; o menu fica por cima. */}
                <Link href={`/admin/kanban/${k.slug}`} className="after:absolute after:inset-0 after:rounded-[12px]">
                  {k.nome}
                </Link>
              </h2>
              <button
                onClick={() => setEditando(editando === k.slug ? null : k.slug)}
                aria-label={`Opções de ${k.nome}`}
                aria-expanded={editando === k.slug}
                className="relative z-10 shrink-0 rounded-[6px] p-1 text-[var(--ink-3)] hover:bg-[var(--surface-3)] hover:text-[var(--ink)]"
              >
                <MoreHorizontal size={16} />
              </button>
            </div>
            <p className="mt-1 text-[0.8rem] text-[var(--ink-2)]">
              {plural(k.cards, "card")} · {plural(k.etapas.length, "etapa")}
              {k.valor > 0 && ` · ${fmtBRL(k.valor)}`}
            </p>
            <div aria-hidden className="mt-3 flex h-1.5 gap-[2px] overflow-hidden rounded-full bg-[var(--surface-3)]">
              {k.etapas.filter((e) => e.n).map((e) => (
                <span key={e.slug} style={{ flexGrow: e.n, background: e.cor }} />
              ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.75rem] text-[var(--ink-2)]">
              {k.etapas.map((e) => (
                <li key={e.slug} className="flex items-center gap-1.5">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: e.cor }} />
                  {e.nome} <b className="font-medium text-[var(--ink)]">{e.n}</b>
                </li>
              ))}
            </ul>
            {editando === k.slug && (
              <Opcoes kanban={k} indice={i} slugs={kanbans.map((x) => x.slug)} onFechar={() => setEditando(null)} />
            )}
          </section>
        ))}
      </div>
    </>
  );
}

function NovoKanban({ kanbans, onFechar }: { kanbans: Resumo[]; onFechar: () => void }) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [base, setBase] = useState("");
  const [erro, setErro] = useState("");
  const [pending, start] = useTransition();

  function criar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    start(async () => {
      const r = await createKanban(nome, base);
      if (r.slug) router.push(`/admin/kanban/${r.slug}`);
      else setErro(r.error ?? "Não foi possível criar o Kanban.");
    });
  }

  return (
    <form onSubmit={criar} className={`${cartao} space-y-3`} aria-label="Novo Kanban">
      <label className="block text-[0.75rem] text-[var(--ink-2)]">
        Nome do Kanban
        <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} required autoFocus className={`${campo} mt-1`} />
      </label>
      <label className="block text-[0.75rem] text-[var(--ink-2)]">
        Etapas iniciais
        <select value={base} onChange={(e) => setBase(e.target.value)} className={`${campo} mt-1`}>
          <option value="">A fazer, Em andamento, Concluído</option>
          {kanbans.map((k) => (
            <option key={k.slug} value={k.slug}>Copiar de: {k.nome}</option>
          ))}
        </select>
      </label>
      {erro && <p role="alert" className="text-[0.78rem] text-[var(--danger)]">{erro}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={primario}>{pending ? "Criando..." : "Criar Kanban"}</button>
        <button type="button" onClick={onFechar} className={secundario}>Cancelar</button>
      </div>
    </form>
  );
}

function Opcoes({
  kanban,
  indice,
  slugs,
  onFechar,
}: {
  kanban: Resumo;
  indice: number;
  slugs: string[];
  onFechar: () => void;
}) {
  const [nome, setNome] = useState(kanban.nome);
  const [confirmar, setConfirmar] = useState(false);
  const [erro, setErro] = useState("");
  const [pending, start] = useTransition();
  const motivo =
    kanban.slug === KANBAN_SITE
      ? "Este Kanban recebe as leads do site e não pode ser excluído."
      : kanban.cards > 0
        ? "Para excluir, antes mova os cards para outro Kanban."
        : "";

  const rodar = (acao: () => Promise<{ error?: string }>, fechar = true) => {
    setErro("");
    start(async () => {
      const r = await acao();
      if (r.error) setErro(r.error);
      else if (fechar) onFechar();
    });
  };
  function mover(dir: -1 | 1) {
    const ordem = [...slugs];
    [ordem[indice], ordem[indice + dir]] = [ordem[indice + dir], ordem[indice]];
    rodar(() => reordenar("accyon_kanbans", ordem), false);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        rodar(() => renameKanban(kanban.slug, nome));
      }}
      className="relative z-10 mt-4 space-y-2 border-t border-[var(--line)] bg-[var(--surface)] pt-3"
    >
      <input value={nome} onChange={(e) => setNome(e.target.value)} aria-label="Nome do Kanban" maxLength={60} required className={campo} />
      <div className="flex flex-wrap gap-1.5">
        <button type="submit" disabled={pending} className={primario}>Salvar nome</button>
        <button type="button" onClick={() => mover(-1)} disabled={pending || indice === 0} aria-label="Mover para antes" className={secundario}>
          <ChevronLeft size={14} />
        </button>
        <button type="button" onClick={() => mover(1)} disabled={pending || indice === slugs.length - 1} aria-label="Mover para depois" className={secundario}>
          <ChevronRight size={14} />
        </button>
        <button type="button" onClick={() => setConfirmar(!confirmar)} disabled={pending || !!motivo} aria-label="Excluir Kanban" className={`${secundario} hover:text-[var(--danger)]`}>
          <Trash2 size={14} />
        </button>
      </div>
      {motivo && <p className="text-[0.75rem] text-[var(--ink-3)]">{motivo}</p>}
      {confirmar && !motivo && (
        <button type="button" onClick={() => rodar(() => deleteKanban(kanban.slug))} disabled={pending} className="rounded-[8px] bg-[var(--danger)] px-3 py-2 text-[0.78rem] font-medium text-white disabled:opacity-50">
          Excluir &quot;{kanban.nome}&quot; e suas etapas
        </button>
      )}
      {erro && <p role="alert" className="text-[0.78rem] text-[var(--danger)]">{erro}</p>}
    </form>
  );
}

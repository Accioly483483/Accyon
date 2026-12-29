"use client";

import { useMemo, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal, Plus, Search, Trash2 } from "lucide-react";
import type { Lead } from "@/lib/db-leads";
import {
  etapaDe,
  fmtBRL,
  respostaCurta,
  valorDaLead,
  TIPOS_ETAPA,
  type Etapa,
  type Kanban,
} from "@/lib/lead-status";
import { updateLeadStatus } from "@/app/(admin)/admin/actions";
import { deleteEtapa, reordenar, saveEtapa } from "@/app/(admin)/admin/config-actions";
import { TechModal, fmtPhone } from "./AdminLeads";
import { NovoLead } from "./NovoLead";
import { EtapaOptions } from "./EtapaOptions";
import { useConfig } from "./ConfigProvider";
import { ResumoCard } from "./LeadExtras";

const opcoes = (ls: Lead[], k: string) =>
  [...new Set(ls.map((l) => respostaCurta(l, k)).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
const semAcento = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const input =
  "rounded-[8px] border border-[var(--line-2)] bg-[var(--surface)] px-3 py-2 text-[0.82rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]";

export function AdminKanban({ kanban, leads: initial }: { kanban: Kanban; leads: Lead[] }) {
  const { etapas: todas, etiquetas, campos } = useConfig();
  const etapas = useMemo(() => todas.filter((e) => e.kanban === kanban.slug), [todas, kanban.slug]);
  const temValor = campos.some((c) => c.tipo === "valor");
  const [cards, setLeads] = useState(initial);
  // Card levado para outro Kanban pela ficha sai deste quadro.
  const leads = useMemo(
    () => cards.filter((l) => etapaDe(todas, l.status)?.kanban === kanban.slug),
    [cards, todas, kanban.slug],
  );
  const [q, setQ] = useState("");
  const [nicho, setNicho] = useState("");
  const [cidade, setCidade] = useState("");
  const [tag, setTag] = useState("");
  const nichos = useMemo(() => opcoes(leads, "Nicho"), [leads]);
  const cidades = useMemo(() => opcoes(leads, "Cidade"), [leads]);
  const termo = semAcento(q.trim());
  const digitos = q.replace(/\D/g, "");
  const visiveis = leads.filter(
    (l) =>
      (!termo ||
        semAcento(`${l.nome} ${l.empresa ?? ""} ${(l.respostas ?? {})["Site"] ?? ""}`).includes(termo) ||
        // Telefone: compara só dígitos, então "(21) 2266-1025" acha "2122661025".
        (digitos.length >= 3 && String(l.whatsapp ?? "").replace(/\D/g, "").includes(digitos))) &&
      (!nicho || respostaCurta(l, "Nicho") === nicho) &&
      (!cidade || respostaCurta(l, "Cidade") === cidade) &&
      (!tag || (l.etiquetas ?? []).includes(tag)),
  );
  const colunaDe = (l: Lead) => etapaDe(todas, l.status)?.slug;
  const [detail, setDetail] = useState<Lead | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [editando, setEditando] = useState<string | null>(null); // slug ou "nova"
  const [error, setError] = useState("");
  const [, startTransition] = useTransition();

  // Otimista: move na tela na hora; se o servidor recusar, volta.
  function move(id: string, to: string) {
    const prev = leads.find((l) => l.id === id);
    if (!prev || colunaDe(prev) === to) return;
    setError("");
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, status: to } : l)));
    startTransition(async () => {
      const res = await updateLeadStatus(id, to);
      if (res.error) {
        setLeads((ls) =>
          ls.map((l) => (l.id === id ? { ...l, status: prev.status } : l)),
        );
        setError(res.error);
      }
    });
  }

  function mover(slug: string, dir: -1 | 1) {
    const i = etapas.findIndex((e) => e.slug === slug);
    const j = i + dir;
    if (j < 0 || j >= etapas.length) return;
    const ordem = etapas.map((e) => e.slug);
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
    startTransition(async () => {
      const r = await reordenar("accyon_etapas", ordem);
      if (r.error) setError(r.error);
    });
  }

  return (
    <div className="mt-6">
      {error && (
        <p className="mb-4 rounded-[10px] bg-[var(--danger-bg)] px-4 py-3 text-[0.85rem] text-[var(--danger)]">
          {error}
        </p>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)]"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nome, site ou WhatsApp"
            aria-label="Buscar por nome, site ou WhatsApp"
            className={`${input} w-56 pl-8`}
          />
        </div>
        {nichos.length > 0 && <select value={nicho} onChange={(e) => setNicho(e.target.value)} aria-label="Filtrar por nicho" className={input}>
          <option value="">Todos os nichos</option>
          {nichos.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>}
        {cidades.length > 0 && <select value={cidade} onChange={(e) => setCidade(e.target.value)} aria-label="Filtrar por cidade" className={input}>
          <option value="">Todas as cidades</option>
          {cidades.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>}
        {etiquetas.length > 0 && (
          <select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Filtrar por etiqueta" className={input}>
            <option value="">Todas as etiquetas</option>
            {etiquetas.map((e) => (
              <option key={e.id} value={e.id}>{e.nome}</option>
            ))}
          </select>
        )}
        {(q || nicho || cidade || tag) && (
          <button
            onClick={() => {
              setQ("");
              setNicho("");
              setCidade("");
              setTag("");
            }}
            className="rounded-[8px] px-2.5 py-2 text-[0.78rem] text-[var(--ink-2)] hover:text-[var(--ink)]"
          >
            Limpar
          </button>
        )}
        <span className="text-[0.75rem] text-[var(--ink-3)]">
          {visiveis.length} de {leads.length}
        </span>
        <div className="ml-auto">
          <NovoLead kanban={kanban} onCreated={(l) => setLeads((ls) => [l, ...ls])} />
        </div>
      </div>

      <div className="flex items-start gap-3 overflow-x-auto pb-3">
        {etapas.map((col, i) => {
          const cards = visiveis.filter((l) => colunaDe(l) === col.slug);
          const total = temValor ? cards.reduce((s, l) => s + valorDaLead(l, campos), 0) : 0;
          return (
            <section
              key={col.slug}
              aria-label={col.nome}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(col.slug);
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                move(e.dataTransfer.getData("text/plain"), col.slug);
              }}
              className={`flex max-h-[calc(100dvh-17rem)] w-64 shrink-0 flex-col rounded-[12px] border bg-[var(--surface)] transition-colors ${
                over === col.slug
                  ? "border-[var(--sinal)]"
                  : "border-[var(--line)]"
              }`}
            >
              <header className="border-b border-[var(--line)] px-3 py-2.5" style={{ borderTop: `3px solid ${col.cor}`, borderTopLeftRadius: 12, borderTopRightRadius: 12 }}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate text-[0.78rem] font-semibold uppercase tracking-wide text-[var(--ink-2)]">
                    {col.nome}
                  </h2>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="rounded-full bg-[var(--surface-3)] px-2 py-0.5 text-[0.7rem] text-[var(--ink-2)]">
                      {cards.length}
                    </span>
                    <button
                      onClick={() => setEditando(editando === col.slug ? null : col.slug)}
                      aria-label={`Editar etapa ${col.nome}`}
                      aria-expanded={editando === col.slug}
                      className="rounded-[6px] p-0.5 text-[var(--ink-3)] hover:bg-[var(--surface-3)] hover:text-[var(--ink)]"
                    >
                      <MoreHorizontal size={15} />
                    </button>
                  </div>
                </div>
                {temValor && total > 0 && (
                  <p className="mt-0.5 text-[0.72rem] text-[var(--ink-3)]">{fmtBRL(total)}</p>
                )}
                {editando === col.slug && (
                  <EtapaForm
                    etapa={col}
                    outras={etapas.filter((e) => e.slug !== col.slug)}
                    qtdLeads={leads.filter((l) => colunaDe(l) === col.slug).length}
                    primeira={i === 0}
                    ultima={i === etapas.length - 1}
                    onMover={(d) => mover(col.slug, d)}
                    onFechar={() => setEditando(null)}
                    onExcluida={(destino) => {
                      setLeads((ls) => ls.map((l) => (colunaDe(l) === col.slug ? { ...l, status: destino } : l)));
                      setEditando(null);
                    }}
                  />
                )}
              </header>

              <div className="flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-2">
                {cards.map((l) => (
                  <article
                    key={l.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", l.id)}
                    className="cursor-grab rounded-[10px] border border-[var(--line-2)] bg-[var(--surface-2)] p-3 shadow-[var(--shadow-card)] active:cursor-grabbing"
                  >
                    <button
                      onClick={() => setDetail(l)}
                      className="block w-full text-left"
                    >
                      <p className="text-[0.85rem] font-medium text-[var(--ink)]">
                        {l.nome}
                      </p>
                      <p className="text-[0.75rem] text-[var(--ink-2)]">
                        {l.empresa}
                      </p>
                      <p className="mt-1 text-[0.72rem] text-[var(--ink-3)]">
                        {l.whatsapp && `${fmtPhone(l.whatsapp)} · `}
                        {new Date(l.created_at).toLocaleDateString("pt-BR")}
                      </p>
                      <ResumoCard lead={l} />
                    </button>
                    <select
                      value={colunaDe(l)}
                      onChange={(e) => move(l.id, e.target.value)}
                      aria-label={`Etapa de ${l.nome}`}
                      className="mt-2 w-full rounded-[6px] border border-[var(--line-2)] bg-[var(--surface)] px-2 py-1 text-[0.75rem] text-[var(--ink-2)] outline-none focus:border-[var(--sinal)]"
                    >
                      <EtapaOptions kanban={kanban.slug} />
                    </select>
                  </article>
                ))}
              </div>
            </section>
          );
        })}

        <div className="w-64 shrink-0">
          {editando === "nova" ? (
            <div className="rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5">
              <p className="text-[0.78rem] font-semibold uppercase tracking-wide text-[var(--ink-2)]">Nova etapa</p>
              <EtapaForm kanban={kanban.slug} onFechar={() => setEditando(null)} />
            </div>
          ) : (
            <button
              onClick={() => setEditando("nova")}
              className="flex w-full items-center justify-center gap-1.5 rounded-[12px] border border-dashed border-[var(--line-2)] px-3 py-3 text-[0.8rem] text-[var(--ink-2)] hover:border-[var(--sinal)] hover:text-[var(--ink)]"
            >
              <Plus size={14} /> Etapa
            </button>
          )}
        </div>
      </div>

      {detail && (
        <TechModal
          lead={detail}
          onClose={() => setDetail(null)}
          onSaved={(p) => setLeads((ls) => ls.map((x) => (x.id === p.id ? { ...x, ...p } : x)))}
        />
      )}
    </div>
  );
}

/** Cria (sem `etapa`) ou edita uma etapa: nome, cor, tipo, posição e exclusão. */
function EtapaForm({
  kanban,
  etapa,
  outras = [],
  qtdLeads = 0,
  primeira,
  ultima,
  onMover,
  onFechar,
  onExcluida,
}: {
  kanban?: string;
  etapa?: Etapa;
  outras?: Etapa[];
  qtdLeads?: number;
  primeira?: boolean;
  ultima?: boolean;
  onMover?: (d: -1 | 1) => void;
  onFechar: () => void;
  onExcluida?: (destino: string) => void;
}) {
  const [nome, setNome] = useState(etapa?.nome ?? "");
  const [cor, setCor] = useState(etapa?.cor ?? "#3b82f6");
  const [tipo, setTipo] = useState<string>(etapa?.tipo ?? "aberta");
  const [destino, setDestino] = useState(outras[0]?.slug ?? "");
  const [confirmar, setConfirmar] = useState(false);
  const [erro, setErro] = useState("");
  const [pending, start] = useTransition();
  const campo =
    "w-full rounded-[6px] border border-[var(--line-2)] bg-[var(--surface)] px-2 py-1 text-[0.78rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]";
  const botao =
    "rounded-[6px] border border-[var(--line-2)] px-1.5 py-1 text-[0.75rem] text-[var(--ink-2)] hover:text-[var(--ink)] disabled:opacity-40";

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    start(async () => {
      const r = await saveEtapa({ slug: etapa?.slug, kanban, nome, cor, tipo });
      if (r.error) setErro(r.error);
      else onFechar();
    });
  }
  function excluir() {
    if (!etapa) return;
    setErro("");
    start(async () => {
      const r = await deleteEtapa(etapa.slug, destino);
      if (r.error) setErro(r.error);
      else onExcluida?.(destino);
    });
  }

  return (
    <form onSubmit={salvar} className="mt-2 space-y-2 normal-case tracking-normal">
      <div className="flex gap-1.5">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome da etapa" aria-label="Nome da etapa" maxLength={60} required autoFocus className={campo} />
        <input type="color" value={cor} onChange={(e) => setCor(e.target.value)} aria-label="Cor da etapa" className="h-7 w-9 shrink-0 cursor-pointer rounded-[6px] border border-[var(--line-2)] bg-transparent" />
      </div>
      <select value={tipo} onChange={(e) => setTipo(e.target.value)} aria-label="Tipo da etapa" className={campo}>
        {TIPOS_ETAPA.map((t) => (
          <option key={t.value} value={t.value}>{t.label}</option>
        ))}
      </select>
      <div className="flex items-center gap-1">
        <button type="submit" disabled={pending} className="rounded-[6px] bg-[var(--sinal)] px-2.5 py-1 text-[0.75rem] font-medium text-[var(--sinal-fg)] disabled:opacity-50">
          {pending ? "Salvando..." : "Salvar"}
        </button>
        <button type="button" onClick={onFechar} className={botao}>Cancelar</button>
        {etapa && (
          <>
            <button type="button" onClick={() => onMover?.(-1)} disabled={primeira || pending} aria-label="Mover para a esquerda" className={botao}>
              <ChevronLeft size={13} />
            </button>
            <button type="button" onClick={() => onMover?.(1)} disabled={ultima || pending} aria-label="Mover para a direita" className={botao}>
              <ChevronRight size={13} />
            </button>
            <button type="button" onClick={() => setConfirmar(!confirmar)} disabled={!outras.length} aria-label="Excluir etapa" className={`${botao} hover:text-[var(--danger)]`}>
              <Trash2 size={13} />
            </button>
          </>
        )}
      </div>
      {confirmar && etapa && (
        <div className="space-y-1.5 rounded-[8px] bg-[var(--danger-bg)] p-2 text-[0.75rem] text-[var(--ink)]">
          {qtdLeads > 0 ? (
            <label className="block">
              {qtdLeads} card{qtdLeads > 1 ? "s vão" : " vai"} para:
              <select value={destino} onChange={(e) => setDestino(e.target.value)} className={`${campo} mt-1`}>
                {outras.map((o) => (
                  <option key={o.slug} value={o.slug}>{o.nome}</option>
                ))}
              </select>
            </label>
          ) : (
            <p>Etapa vazia.</p>
          )}
          <button type="button" onClick={excluir} disabled={pending} className="rounded-[6px] bg-[var(--danger)] px-2.5 py-1 font-medium text-white disabled:opacity-50">
            Excluir etapa
          </button>
        </div>
      )}
      {erro && <p className="text-[0.75rem] text-[var(--danger)]">{erro}</p>}
    </form>
  );
}

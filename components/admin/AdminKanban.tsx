"use client";

import { useMemo, useState, useTransition } from "react";
import { Search } from "lucide-react";
import type { Lead } from "@/lib/db-leads";
import { LEAD_STATUSES, statusOf, type LeadStatus } from "@/lib/lead-status";
import { updateLeadStatus } from "@/app/(admin)/admin/actions";
import { TechModal, fmtPhone } from "./AdminLeads";
import { NovoLead } from "./NovoLead";

// Nicho e cidade vêm das respostas da prospecção; "Nutrição (esportiva, ...)" vira "Nutrição".
const campo = (l: Lead, k: string) =>
  String((l.respostas ?? {})[k] ?? "").replace(/\s*\(.*$/, "").trim();
const opcoes = (ls: Lead[], k: string) =>
  [...new Set(ls.map((l) => campo(l, k)).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
const semAcento = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const input =
  "rounded-[8px] border border-[var(--line-2)] bg-[var(--surface)] px-3 py-2 text-[0.82rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]";

export function AdminKanban({ leads: initial }: { leads: Lead[] }) {
  const [leads, setLeads] = useState(initial);
  const [q, setQ] = useState("");
  const [nicho, setNicho] = useState("");
  const [cidade, setCidade] = useState("");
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
      (!nicho || campo(l, "Nicho") === nicho) &&
      (!cidade || campo(l, "Cidade") === cidade),
  );
  const [detail, setDetail] = useState<Lead | null>(null);
  const [over, setOver] = useState<LeadStatus | null>(null);
  const [error, setError] = useState("");
  const [, startTransition] = useTransition();

  // Otimista: move na tela na hora; se o servidor recusar, volta.
  function move(id: string, to: LeadStatus) {
    const prev = leads.find((l) => l.id === id);
    if (!prev || statusOf(prev.status) === to) return;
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
        <select value={nicho} onChange={(e) => setNicho(e.target.value)} aria-label="Filtrar por nicho" className={input}>
          <option value="">Todos os nichos</option>
          {nichos.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        <select value={cidade} onChange={(e) => setCidade(e.target.value)} aria-label="Filtrar por cidade" className={input}>
          <option value="">Todas as cidades</option>
          {cidades.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {(q || nicho || cidade) && (
          <button
            onClick={() => {
              setQ("");
              setNicho("");
              setCidade("");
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
          <NovoLead onCreated={(l) => setLeads((ls) => [l, ...ls])} />
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-3">
        {LEAD_STATUSES.map((col) => {
          const cards = visiveis.filter((l) => statusOf(l.status) === col.value);
          return (
            <section
              key={col.value}
              aria-label={col.label}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(col.value);
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                move(e.dataTransfer.getData("text/plain"), col.value);
              }}
              className={`flex max-h-[calc(100dvh-17rem)] w-64 shrink-0 flex-col rounded-[12px] border bg-[var(--surface)] transition-colors ${
                over === col.value
                  ? "border-[var(--sinal)]"
                  : "border-[var(--line)]"
              }`}
            >
              <header className="flex items-center justify-between border-b border-[var(--line)] px-3 py-2.5">
                <h2 className="text-[0.78rem] font-semibold uppercase tracking-wide text-[var(--ink-2)]">
                  {col.label}
                </h2>
                <span className="rounded-full bg-[var(--surface-3)] px-2 py-0.5 text-[0.7rem] text-[var(--ink-2)]">
                  {cards.length}
                </span>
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
                        {fmtPhone(l.whatsapp)} ·{" "}
                        {new Date(l.created_at).toLocaleDateString("pt-BR")}
                      </p>
                    </button>
                    <select
                      value={statusOf(l.status)}
                      onChange={(e) => move(l.id, e.target.value as LeadStatus)}
                      aria-label={`Etapa de ${l.nome}`}
                      className="mt-2 w-full rounded-[6px] border border-[var(--line-2)] bg-[var(--surface)] px-2 py-1 text-[0.75rem] text-[var(--ink-2)] outline-none focus:border-[var(--sinal)]"
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {detail && (
        <TechModal
          lead={detail}
          onClose={() => setDetail(null)}
          onSaved={(l) => setLeads((ls) => ls.map((x) => (x.id === l.id ? l : x)))}
        />
      )}
    </div>
  );
}

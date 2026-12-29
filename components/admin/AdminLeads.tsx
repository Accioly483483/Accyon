"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  Monitor,
  User,
  ClipboardList,
  Download,
  Search,
  X,
  MapPin,
  Cpu,
  Globe,
  Tag,
  FileText,
  StickyNote,
  Tags,
  SlidersHorizontal,
} from "lucide-react";
import type { Lead } from "@/lib/db-leads";

/** Só o que mudou na lead; quem guarda a lista mescla. */
export type LeadPatch = Partial<Lead> & { id: string };
import { etapaDe } from "@/lib/lead-status";
import { useConfig } from "./ConfigProvider";
import { EditorCampos, EditorEtiquetas } from "./LeadExtras";
import { BriefingMarkdown } from "./BriefingMarkdown";
import { EtapaOptions } from "./EtapaOptions";
import { NovoLead } from "./NovoLead";
import { updateLeadNotas, updateLeadStatus } from "@/app/(admin)/admin/actions";

/** Rótulos das chaves de `respostas`; chave sem rótulo aparece crua. */
const RESPOSTA_LABEL: Record<string, string> = {
  melhoria: "O que gostaria que fosse diferente",
};

/** Ordem dos campos dos leads de prospecção (o jsonb do Postgres não guarda a ordem). Chave fora da lista vai para o fim. */
const ORDEM_PROSPECCAO = [
  "Negócio", "Nicho", "Cidade", "Bairro", "O que vi",
  "Necessidade (0-5)", "Pagar (0-3)", "Contato (0-2)", "Nota (0-10)", "Pacote sugerido",
  "Canal recomendado", "Antes de entrar em contato", "Mensagem de abertura",
  "Site", "Instagram", "E-mail", "Canais e fontes", "Última avaliação no Google",
  "Conselho / regra de publicidade", "Pendências", "Como capturei", "Rodada", "Briefing (arquivo)",
];
const ordem = (k: string) => {
  const i = ORDEM_PROSPECCAO.indexOf(k);
  return i < 0 ? ORDEM_PROSPECCAO.length : i;
};

function baixar(nome: string, texto: string) {
  const url = URL.createObjectURL(new Blob([texto], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `briefing-${nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // revogar na hora pode cancelar o download antes de o navegador ler o arquivo
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const PAGE_SIZE = 25;

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
// Número salvo com "+" é internacional (ex.: "+19549524543"); sem "+" é brasileiro (DDD + número).
const isIntl = (d: string) => String(d ?? "").trim().startsWith("+");

export const waHref = (d: string) => {
  const n = String(d ?? "").replace(/\D/g, "");
  return `https://wa.me/${isIntl(d) || n.length > 11 ? n : "55" + n}`;
};

// Prospecção grava Instagram como link ou "@perfil (... seguidores): resumo"; aqui sai só o perfil.
export const igPerfil = (raw: unknown) => {
  const t = String(raw ?? "");
  const m = t.match(/instagram\.com\/([A-Za-z0-9._]+)/i) ?? t.match(/@([A-Za-z0-9._]+)/);
  return m ? m[1].replace(/\.$/, "") : "";
};

// Campo "Site": endereço ou texto ("sem site", "x.com.br (fora do ar)"). Devolve o primeiro domínio.
export const siteHref = (raw: unknown) => {
  const m = String(raw ?? "").match(/(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s)]*)?/i);
  if (!m) return "";
  return /^https?:\/\//i.test(m[0]) ? m[0] : `https://${m[0]}`;
};

export const fmtPhone = (d: string) => {
  const n = String(d ?? "").replace(/\D/g, "");
  if (isIntl(d)) {
    if (n.length === 11 && n[0] === "1") return `+1 ${n.slice(1, 4)}-${n.slice(4, 7)}-${n.slice(7)}`;
    return `+${n}`;
  }
  if (n.length === 11) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  if (n.length === 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return d;
};

type SortKey = "created_at" | "form_slug" | "nome" | "empresa";

export function AdminLeads({ leads: initial }: { leads: Lead[] }) {
  const { etapas, kanbans } = useConfig();
  const statusLabel = (s: string) => etapaDe(etapas, s)?.nome ?? s;
  const kanbanDe = (s: string) => kanbans.find((k) => k.slug === etapaDe(etapas, s)?.kanban)?.nome ?? "";
  const [leads, setLeads] = useState(initial);
  const [q, setQ] = useState("");
  const [origem, setOrigem] = useState("");
  const [kanban, setKanban] = useState("");
  const [utmS, setUtmS] = useState("");
  const [utmM, setUtmM] = useState("");
  const [utmC, setUtmC] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const [detail, setDetail] = useState<Lead | null>(null);

  const origens = useMemo(
    () => [...new Set(leads.map((l) => l.form_slug))].sort(),
    [leads],
  );

  const stats = useMemo(() => {
    const now = Date.now();
    const week = leads.filter(
      (l) => now - new Date(l.created_at).getTime() < 7 * 864e5,
    ).length;
    const porOrigem = new Map<string, number>();
    leads.forEach((l) =>
      porOrigem.set(l.form_slug, (porOrigem.get(l.form_slug) ?? 0) + 1),
    );
    return { total: leads.length, week, porOrigem: [...porOrigem].sort((a, b) => b[1] - a[1]) };
  }, [leads]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    let r = leads.filter((l) => {
      if (origem && l.form_slug !== origem) return false;
      if (kanban && etapaDe(etapas, l.status)?.kanban !== kanban) return false;
      if (utmS && !(l.utms?.utm_source ?? "").toLowerCase().includes(utmS.toLowerCase()))
        return false;
      if (utmM && !(l.utms?.utm_medium ?? "").toLowerCase().includes(utmM.toLowerCase()))
        return false;
      if (utmC && !(l.utms?.utm_campaign ?? "").toLowerCase().includes(utmC.toLowerCase()))
        return false;
      if (t) {
        const hay = [l.nome, l.email, l.empresa, l.whatsapp]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(t)) return false;
      }
      return true;
    });
    r = [...r].sort((a, b) => {
      const av = String(a[sortKey] ?? "");
      const bv = String(b[sortKey] ?? "");
      const cmp =
        sortKey === "created_at" ? av.localeCompare(bv) : av.localeCompare(bv, "pt-BR");
      return sortDir === "asc" ? cmp : -cmp;
    });
    return r;
  }, [leads, etapas, q, origem, kanban, utmS, utmM, utmC, sortKey, sortDir]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const cur = Math.min(page, pages - 1);
  const rows = filtered.slice(cur * PAGE_SIZE, cur * PAGE_SIZE + PAGE_SIZE);

  function toggleSort(k: SortKey) {
    if (k === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir(k === "created_at" ? "desc" : "asc");
    }
  }

  function clear() {
    setQ("");
    setOrigem("");
    setKanban("");
    setUtmS("");
    setUtmM("");
    setUtmC("");
    setPage(0);
  }

  function exportCsv() {
    const BOM = "﻿";
    const head = [
      "Nome",
      "Email",
      "WhatsApp",
      "Empresa",
      "Origem",
      "Servicos",
      "Kanban",
      "Status",
      "UTM Source",
      "UTM Medium",
      "UTM Campaign",
      "Cidade",
      "Device",
      "Browser",
      "Criado em",
    ];
    const esc = (v: unknown) => {
      const s = String(v ?? "");
      return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const md = (l: Lead) => (l.metadata ?? {}) as Record<string, unknown>;
    const body = filtered
      .map((l) =>
        [
          l.nome,
          l.email,
          l.whatsapp,
          l.empresa,
          l.form_slug,
          (l.servicos ?? []).join(" | "),
          kanbanDe(l.status),
          statusLabel(l.status),
          l.utms?.utm_source ?? "",
          l.utms?.utm_medium ?? "",
          l.utms?.utm_campaign ?? "",
          md(l).city ?? "",
          md(l).device ?? "",
          md(l).browser ?? "",
          fmtDateTime(l.created_at),
        ]
          .map(esc)
          .join(";"),
      )
      .join("\n");
    const blob = new Blob([BOM + head.join(";") + "\n" + body], {
      type: "text/csv;charset=utf-8",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `leads-accyon-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const input =
    "rounded-[8px] border border-[var(--line-2)] bg-[var(--surface)] px-3 py-2 text-[0.82rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]";

  return (
    <div className="mt-6">
      {/* stats */}
      <div className="flex flex-wrap items-center gap-3">
        <Stat label="Total" value={stats.total} />
        <Stat label="Últimos 7 dias" value={stats.week} />
        <div className="flex flex-wrap gap-1.5">
          {stats.porOrigem.map(([k, v]) => (
            <span
              key={k}
              className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[0.72rem] text-[var(--ink-2)]"
            >
              {k} <b className="text-[var(--ink)]">{v}</b>
            </span>
          ))}
        </div>
      </div>

      {/* filtros */}
      <div className="mt-5 flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-3">
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)]"
          />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="Buscar nome, e-mail, empresa, WhatsApp"
            className={`${input} w-64 pl-8`}
          />
        </div>
        <select
          value={origem}
          onChange={(e) => {
            setOrigem(e.target.value);
            setPage(0);
          }}
          className={input}
        >
          <option value="">Todas as origens</option>
          {origens.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        {kanbans.length > 1 && (
          <select
            value={kanban}
            onChange={(e) => {
              setKanban(e.target.value);
              setPage(0);
            }}
            aria-label="Filtrar por Kanban"
            className={input}
          >
            <option value="">Todos os Kanbans</option>
            {kanbans.map((k) => (
              <option key={k.slug} value={k.slug}>{k.nome}</option>
            ))}
          </select>
        )}
        <input
          value={utmS}
          onChange={(e) => setUtmS(e.target.value)}
          placeholder="utm_source"
          className={`${input} w-32`}
        />
        <input
          value={utmM}
          onChange={(e) => setUtmM(e.target.value)}
          placeholder="utm_medium"
          className={`${input} w-32`}
        />
        <input
          value={utmC}
          onChange={(e) => setUtmC(e.target.value)}
          placeholder="utm_campaign"
          className={`${input} w-36`}
        />
        <button
          onClick={clear}
          className="rounded-[8px] px-2.5 py-2 text-[0.78rem] text-[var(--ink-2)] hover:text-[var(--ink)]"
        >
          Limpar
        </button>
        <button
          onClick={exportCsv}
          className="ml-auto flex items-center gap-1.5 rounded-[8px] border border-[var(--line-2)] px-3 py-2 text-[0.78rem] text-[var(--ink)] hover:bg-[var(--surface-2)]"
        >
          <Download size={14} /> CSV
        </button>
        <NovoLead onCreated={(l) => setLeads((ls) => [l, ...ls])} />
      </div>

      {/* tabela */}
      <div className="mt-4 overflow-x-auto rounded-[12px] border border-[var(--line)]">
        <table className="w-full border-collapse text-[0.82rem]">
          <thead>
            <tr className="border-b border-[var(--line-2)] text-left text-[var(--ink-2)]">
              <Th onClick={() => toggleSort("created_at")} active={sortKey === "created_at"} dir={sortDir}>
                Data
              </Th>
              <Th onClick={() => toggleSort("form_slug")} active={sortKey === "form_slug"} dir={sortDir}>
                Origem
              </Th>
              <Th onClick={() => toggleSort("nome")} active={sortKey === "nome"} dir={sortDir}>
                Nome
              </Th>
              <Th onClick={() => toggleSort("empresa")} active={sortKey === "empresa"} dir={sortDir}>
                Empresa
              </Th>
              <th className="px-3 py-2.5 font-medium">E-mail</th>
              <th className="px-3 py-2.5 font-medium">WhatsApp</th>
              <th className="px-3 py-2.5 font-medium">Serviços</th>
              <th className="px-3 py-2.5 font-medium">Kanban</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
              <th className="px-3 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={10} className="px-3 py-10 text-center text-[var(--ink-2)]">
                  Nenhuma lead com esses filtros.
                </td>
              </tr>
            )}
            {rows.map((l) => (
              <tr
                key={l.id}
                className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--surface-2)]"
              >
                <td className="whitespace-nowrap px-3 py-2.5 text-[var(--ink-2)]">
                  {fmtDate(l.created_at)}
                </td>
                <td className="px-3 py-2.5">
                  <span className="rounded-[6px] bg-[var(--surface-3)] px-2 py-0.5 text-[0.72rem] text-[var(--ink-2)]">
                    {l.form_slug}
                  </span>
                </td>
                <td className="px-3 py-2.5 font-medium text-[var(--ink)]">{l.nome}</td>
                <td className="px-3 py-2.5 text-[var(--ink-2)]">{l.empresa}</td>
                <td className="px-3 py-2.5 text-[var(--ink-2)]">{l.email}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[var(--ink-2)]">
                  {fmtPhone(l.whatsapp)}
                </td>
                <td className="px-3 py-2.5 text-[var(--ink-2)]">
                  {(l.servicos ?? []).length}
                </td>
                <td className="px-3 py-2.5 text-[var(--ink-2)]">{kanbanDe(l.status)}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[var(--ink-2)]">
                  {statusLabel(l.status)}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    onClick={() => setDetail(l)}
                    aria-label="Detalhes da lead"
                    className="rounded-[8px] p-1.5 text-[var(--ink-3)] hover:bg-[var(--surface-3)] hover:text-[var(--ink)]"
                  >
                    <Monitor size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* paginação */}
      <div className="mt-3 flex items-center justify-between text-[0.78rem] text-[var(--ink-2)]">
        <span>
          {filtered.length === 0
            ? "0"
            : `${cur * PAGE_SIZE + 1}–${Math.min(
                (cur + 1) * PAGE_SIZE,
                filtered.length,
              )}`}{" "}
          de {filtered.length}
        </span>
        <div className="flex gap-2">
          <button
            disabled={cur === 0}
            onClick={() => setPage(cur - 1)}
            className="rounded-[8px] border border-[var(--line-2)] px-3 py-1.5 hover:text-[var(--ink)] disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            disabled={cur >= pages - 1}
            onClick={() => setPage(cur + 1)}
            className="rounded-[8px] border border-[var(--line-2)] px-3 py-1.5 hover:text-[var(--ink)] disabled:opacity-40"
          >
            Próxima
          </button>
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

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5">
      <div className="text-[1.3rem] font-bold leading-none text-[var(--ink)]">
        {value}
      </div>
      <div className="mt-1 text-[0.7rem] uppercase tracking-wide text-[var(--ink-3)]">
        {label}
      </div>
    </div>
  );
}

function Th({
  children,
  onClick,
  active,
  dir,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active: boolean;
  dir: "asc" | "desc";
}) {
  return (
    <th className="px-3 py-2.5 font-medium">
      <button
        onClick={onClick}
        className="flex items-center gap-1 hover:text-[var(--ink)]"
      >
        {children}
        <span className="text-[0.65rem]">{active ? (dir === "asc" ? "▲" : "▼") : ""}</span>
      </button>
    </th>
  );
}

export function TechModal({
  lead,
  onClose,
  onSaved,
}: {
  lead: Lead;
  onClose: () => void;
  onSaved?: (patch: LeadPatch) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const { etapas, kanbans } = useConfig();
  // Card simples não veio do site: esconde as seções de visita, que estariam vazias.
  const simples =
    lead.form_slug === "manual" &&
    kanbans.find((k) => k.slug === etapaDe(etapas, lead.status)?.kanban)?.cadastro === "simples";
  const m = (lead.metadata ?? {}) as Record<string, string>;
  const utms = Object.entries(lead.utms ?? {});
  const briefing = String((lead.respostas ?? {})["Briefing"] ?? "").trim();
  const site = String((lead.respostas ?? {})["Site"] ?? "").trim();
  const ig = igPerfil((lead.respostas ?? {})["Instagram"]);
  const igTexto = String((lead.respostas ?? {})["Instagram"] ?? "").trim();
  const respostas = Object.entries(lead.respostas ?? {})
    .filter(([k, v]) => k !== "Briefing" && k !== "Site" && String(v ?? "").trim() !== "")
    .sort(([a], [b]) => ordem(a) - ordem(b));

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-[16px] border border-[var(--line-2)] bg-[var(--surface)] p-6 shadow-[var(--shadow-pop)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Detalhes da lead"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[0.95rem] font-semibold text-[var(--ink)]">
              {lead.nome}
            </p>
            <p className="text-[0.78rem] text-[var(--ink-2)]">
              {lead.empresa && `${lead.empresa} · `}{fmtDateTime(lead.created_at)}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-[8px] p-1 text-[var(--ink-3)] hover:text-[var(--ink)]"
          >
            <X size={18} />
          </button>
        </div>

        <Section icon={<User size={14} />} title="Contato">
          <Field label="Nome">{lead.nome}</Field>
          <Field label="WhatsApp">
            {lead.whatsapp && <a
              href={waHref(lead.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--sinal)] hover:underline"
            >
              {fmtPhone(lead.whatsapp)}
            </a>}
          </Field>
          <Field label="E-mail">
            {lead.email && <a href={`mailto:${lead.email}`} className="break-all text-[var(--sinal)] hover:underline">
              {lead.email}
            </a>}
          </Field>
          <Field label="Site">
            {site ? (
              siteHref(site) ? (
                <a href={siteHref(site)} target="_blank" rel="noopener noreferrer" className="break-all text-[var(--sinal)] hover:underline">
                  {site}
                </a>
              ) : (
                site
              )
            ) : (
              "—"
            )}
          </Field>
          <Field label="Instagram">
            {ig ? (
              <a href={`https://www.instagram.com/${ig}/`} target="_blank" rel="noopener noreferrer" className="text-[var(--sinal)] hover:underline">
                @{ig}
              </a>
            ) : (
              <span className="text-[var(--ink-3)]">{igTexto || "—"}</span>
            )}
          </Field>
          <Field label="Empresa">{lead.empresa}</Field>
          <Field label="Origem">{lead.form_slug}</Field>
          <MoverEtapa lead={lead} onSaved={onSaved} />
        </Section>
        <Section icon={<Tags size={14} />} title="Etiquetas">
          <EditorEtiquetas lead={lead} onSaved={onSaved} />
        </Section>
        <Section icon={<SlidersHorizontal size={14} />} title="Campos">
          <EditorCampos lead={lead} onSaved={onSaved} />
        </Section>
        {!simples && <Section icon={<ClipboardList size={14} />} title="Serviços de interesse">
          <ul className="list-inside list-disc text-[var(--ink)]">
            {(lead.servicos ?? []).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Section>}
        <Notas lead={lead} onSaved={onSaved} />
        {briefing && (
          <Section icon={<FileText size={14} />} title="Briefing">
            <details className="group">
              <summary className="cursor-pointer text-[var(--sinal)] hover:underline">
                Abrir briefing completo
              </summary>
              <div className="mt-2 rounded-[10px] bg-[var(--surface-3)] p-3">
                <BriefingMarkdown text={briefing} />
              </div>
            </details>
            <button
              type="button"
              onClick={() => baixar(lead.nome ?? "lead", briefing)}
              className="mt-2 inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--line-2)] px-2.5 py-1 text-[0.78rem] text-[var(--ink)] hover:bg-[var(--surface-3)]"
            >
              <Download size={13} /> Baixar briefing (.md)
            </button>
          </Section>
        )}
        {respostas.map(([k, v]) => (
          <Section key={k} title={RESPOSTA_LABEL[k] ?? k}>
            <p className="whitespace-pre-wrap text-[var(--ink)]">
              {typeof v === "string" ? v : JSON.stringify(v)}
            </p>
          </Section>
        ))}
        {!simples && <>
        <Section icon={<MapPin size={14} />} title="Geolocalização">
          <p className="text-[var(--ink)]">{m.location || "—"}</p>
          <p className="text-[0.75rem] text-[var(--ink-3)]">IP {m.ip || "—"}</p>
        </Section>
        <Section icon={<Cpu size={14} />} title="Dispositivo">
          <p className="text-[var(--ink)]">
            {[m.os, m.device].filter(Boolean).join(" · ") || "—"}
          </p>
          <p className="text-[0.75rem] text-[var(--ink-3)]">
            {m.screenResolution || ""} {m.windowSize ? `· janela ${m.windowSize}` : ""}
          </p>
        </Section>
        <Section icon={<Globe size={14} />} title="Navegador">
          <p className="text-[var(--ink)]">
            {[m.browser, m.language].filter(Boolean).join(" · ") || "—"}
          </p>
        </Section>
        <Section icon={<Tag size={14} />} title="Origem (UTMs)">
          {utms.length === 0 ? (
            <p className="text-[var(--ink-3)]">acesso direto</p>
          ) : (
            utms.map(([k, v]) => (
              <p key={k} className="text-[0.8rem]">
                <span className="text-[var(--ink-3)]">{k}:</span>{" "}
                <span className="text-[var(--ink)]">{String(v)}</span>
              </p>
            ))
          )}
        </Section>
        </>}
      </div>
    </div>
  );
}

/** Troca a etapa pela ficha, inclusive para uma etapa de outro Kanban. */
function MoverEtapa({ lead, onSaved }: { lead: Lead; onSaved?: (patch: LeadPatch) => void }) {
  const { etapas } = useConfig();
  const [atual, setAtual] = useState(etapaDe(etapas, lead.status)?.slug ?? "");
  const [erro, setErro] = useState("");
  const [pending, startTransition] = useTransition();

  function mudar(status: string) {
    const antes = atual;
    setErro("");
    setAtual(status);
    startTransition(async () => {
      const res = await updateLeadStatus(lead.id, status);
      if (res.error) {
        setAtual(antes);
        setErro(res.error);
      } else onSaved?.({ id: lead.id, status });
    });
  }

  return (
    <Field label="Etapa">
      <select
        value={atual}
        onChange={(e) => mudar(e.target.value)}
        disabled={pending}
        aria-label="Kanban e etapa"
        className="w-full rounded-[6px] border border-[var(--line-2)] bg-[var(--surface)] px-2 py-1 text-[0.82rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]"
      >
        <EtapaOptions />
      </select>
      {erro && <span role="alert" className="text-[0.75rem] text-[var(--danger)]">{erro}</span>}
    </Field>
  );
}

function Notas({ lead, onSaved }: { lead: Lead; onSaved?: (patch: LeadPatch) => void }) {
  const [texto, setTexto] = useState(lead.notas ?? "");
  const [salvo, setSalvo] = useState(lead.notas ?? "");
  const [msg, setMsg] = useState("");
  const [pending, startTransition] = useTransition();

  function salvar() {
    setMsg("");
    startTransition(async () => {
      const res = await updateLeadNotas(lead.id, texto);
      if (res.error) return setMsg(res.error);
      setSalvo(texto);
      setMsg("Salvo");
      onSaved?.({ id: lead.id, notas: texto });
    });
  }

  return (
    <Section icon={<StickyNote size={14} />} title="Notas do usuário">
      <textarea
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setMsg("");
        }}
        maxLength={5000}
        rows={4}
        placeholder="Anotações sobre esta lead"
        aria-label="Notas do usuário"
        className="w-full resize-y rounded-[8px] border border-[var(--line-2)] bg-[var(--surface)] px-3 py-2 text-[0.82rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]"
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={salvar}
          disabled={pending || texto === salvo}
          className="rounded-[8px] border border-[var(--line-2)] px-2.5 py-1 text-[0.78rem] text-[var(--ink)] hover:bg-[var(--surface-3)] disabled:opacity-50"
        >
          {pending ? "Salvando..." : "Salvar notas"}
        </button>
        {msg && (
          <span className={`text-[0.75rem] ${msg === "Salvo" ? "text-[var(--ink-3)]" : "text-[var(--danger)]"}`}>
            {msg}
          </span>
        )}
      </div>
    </Section>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon?: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5 border-t border-[var(--line)] pt-4 first:mt-4">
      <h3 className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-wide text-[var(--ink-2)]">
        {icon}
        {title}
      </h3>
      <div className="mt-1.5 space-y-0.5 text-[0.85rem]">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <p className="flex gap-2">
      <span className="w-20 shrink-0 text-[var(--ink-3)]">{label}</span>
      <span className="min-w-0 text-[var(--ink)]">{children || "—"}</span>
    </p>
  );
}

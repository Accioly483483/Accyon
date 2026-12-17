"use client";

import { useState, useTransition } from "react";
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from "lucide-react";
import {
  TIPOS_CAMPO,
  temOpcoes,
  type Campo,
  type Etiqueta,
  type TipoCampo,
} from "@/lib/lead-status";
import {
  deleteCampo,
  deleteEtiqueta,
  reordenar,
  saveCampo,
  saveEtiqueta,
} from "@/app/(admin)/admin/config-actions";
import { useConfig } from "./ConfigProvider";
import { Chip } from "./LeadExtras";

const input =
  "w-full rounded-[8px] border border-[var(--line-2)] bg-[var(--surface)] px-3 py-2 text-[0.82rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]";
const botao =
  "rounded-[8px] border border-[var(--line-2)] p-1.5 text-[var(--ink-3)] hover:bg-[var(--surface-3)] hover:text-[var(--ink)] disabled:opacity-30";
const primario =
  "rounded-[8px] bg-[var(--sinal)] px-3 py-2 text-[0.78rem] font-medium text-[var(--sinal-fg)] hover:opacity-90 disabled:opacity-50";
const secundario =
  "rounded-[8px] px-3 py-2 text-[0.78rem] text-[var(--ink-2)] hover:text-[var(--ink)]";

export function Configuracoes() {
  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <Etiquetas />
      <Campos />
    </div>
  );
}

function Painel({ titulo, desc, children }: { titulo: string; desc: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-5">
      <h2 className="text-[0.95rem] font-semibold text-[var(--ink)]">{titulo}</h2>
      <p className="mt-0.5 text-[0.8rem] text-[var(--ink-2)]">{desc}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Setas de ordem + lápis + lixeira de uma linha. */
function Acoes({
  i,
  total,
  onMover,
  onEditar,
  onExcluir,
  pending,
}: {
  i: number;
  total: number;
  onMover: (d: -1 | 1) => void;
  onEditar: () => void;
  onExcluir: () => void;
  pending: boolean;
}) {
  const [confirmar, setConfirmar] = useState(false);
  return (
    <div className="flex shrink-0 gap-1">
      <button onClick={() => onMover(-1)} disabled={i === 0 || pending} aria-label="Subir" className={botao}><ChevronUp size={14} /></button>
      <button onClick={() => onMover(1)} disabled={i === total - 1 || pending} aria-label="Descer" className={botao}><ChevronDown size={14} /></button>
      <button onClick={onEditar} aria-label="Editar" className={botao}><Pencil size={14} /></button>
      {confirmar ? (
        <button onClick={onExcluir} onBlur={() => setConfirmar(false)} disabled={pending} autoFocus className="rounded-[8px] bg-[var(--danger)] px-2 text-[0.72rem] font-medium text-white">
          Confirmar exclusão
        </button>
      ) : (
        <button onClick={() => setConfirmar(true)} disabled={pending} aria-label="Excluir" className={`${botao} hover:text-[var(--danger)]`}><Trash2 size={14} /></button>
      )}
    </div>
  );
}

function useOrdem<T>(lista: T[], chave: (x: T) => string, tabela: "accyon_etiquetas" | "accyon_campos") {
  const [pending, start] = useTransition();
  const [erro, setErro] = useState("");
  function mover(i: number, d: -1 | 1) {
    const ks = lista.map(chave);
    [ks[i], ks[i + d]] = [ks[i + d], ks[i]];
    start(async () => setErro((await reordenar(tabela, ks)).error ?? ""));
  }
  function excluir(acao: () => Promise<{ error?: string }>) {
    start(async () => setErro((await acao()).error ?? ""));
  }
  return { pending, erro, setErro, mover, excluir };
}

/* ---------------- Etiquetas ---------------- */

function Etiquetas() {
  const { etiquetas } = useConfig();
  const [editando, setEditando] = useState<Etiqueta | "nova" | null>(null);
  const o = useOrdem(etiquetas, (e) => e.id, "accyon_etiquetas");

  return (
    <Painel titulo="Etiquetas" desc="Marcadores coloridos para as leads. Aparecem no card do Kanban e na ficha do contato.">
      <ul className="space-y-2">
        {etiquetas.map((e, i) =>
          editando !== "nova" && editando?.id === e.id ? (
            <li key={e.id}><EtiquetaForm etiqueta={e} onFechar={() => setEditando(null)} /></li>
          ) : (
            <li key={e.id} className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--line)] px-3 py-2">
              <Chip e={e} />
              <Acoes i={i} total={etiquetas.length} pending={o.pending} onMover={(d) => o.mover(i, d)} onEditar={() => setEditando(e)} onExcluir={() => o.excluir(() => deleteEtiqueta(e.id))} />
            </li>
          ),
        )}
      </ul>
      {etiquetas.length === 0 && editando !== "nova" && (
        <p className="text-[0.8rem] text-[var(--ink-3)]">Nenhuma etiqueta ainda.</p>
      )}
      {o.erro && <p className="mt-2 text-[0.78rem] text-[var(--danger)]">{o.erro}</p>}
      <div className="mt-3">
        {editando === "nova" ? (
          <EtiquetaForm onFechar={() => setEditando(null)} />
        ) : (
          <button onClick={() => setEditando("nova")} className={`${primario} flex items-center gap-1.5`}>
            <Plus size={14} /> Nova etiqueta
          </button>
        )}
      </div>
    </Painel>
  );
}

function EtiquetaForm({ etiqueta, onFechar }: { etiqueta?: Etiqueta; onFechar: () => void }) {
  const [nome, setNome] = useState(etiqueta?.nome ?? "");
  const [cor, setCor] = useState(etiqueta?.cor ?? "#3b82f6");
  const [erro, setErro] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveEtiqueta({ id: etiqueta?.id, nome, cor });
          if (r.error) setErro(r.error);
          else onFechar();
        });
      }}
      className="rounded-[10px] border border-[var(--sinal)] p-3"
    >
      <div className="flex items-center gap-2">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome da etiqueta" aria-label="Nome da etiqueta" maxLength={40} required autoFocus className={input} />
        <input type="color" value={cor} onChange={(e) => setCor(e.target.value)} aria-label="Cor" className="h-9 w-11 shrink-0 cursor-pointer rounded-[8px] border border-[var(--line-2)] bg-transparent" />
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span className="mr-auto"><Chip e={{ nome: nome || "Prévia", cor }} /></span>
        <button type="button" onClick={onFechar} className={secundario}>Cancelar</button>
        <button type="submit" disabled={pending} className={primario}>{pending ? "Salvando..." : "Salvar"}</button>
      </div>
      {erro && <p className="mt-2 text-[0.78rem] text-[var(--danger)]">{erro}</p>}
    </form>
  );
}

/* ---------------- Campos ---------------- */

const nomeTipo = (t: TipoCampo) => TIPOS_CAMPO.find((x) => x.value === t)?.label ?? t;

function Campos() {
  const { campos } = useConfig();
  const [editando, setEditando] = useState<Campo | "novo" | null>(null);
  const o = useOrdem(campos, (c) => c.id, "accyon_campos");

  return (
    <Painel titulo="Campos" desc="Informações extras de cada lead, editadas na ficha do contato. Marque “no card” para mostrar também no Kanban. Campos “Valor (R$)” somam no Dashboard.">
      <ul className="space-y-2">
        {campos.map((c, i) =>
          editando !== "novo" && editando?.id === c.id ? (
            <li key={c.id}><CampoForm campo={c} onFechar={() => setEditando(null)} /></li>
          ) : (
            <li key={c.id} className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--line)] px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-[0.85rem] font-medium text-[var(--ink)]">{c.nome}</p>
                <p className="truncate text-[0.72rem] text-[var(--ink-3)]">
                  {nomeTipo(c.tipo)}
                  {c.opcoes.length > 0 && ` · ${c.opcoes.join(", ")}`}
                  {c.no_card && " · no card"}
                </p>
              </div>
              <Acoes i={i} total={campos.length} pending={o.pending} onMover={(d) => o.mover(i, d)} onEditar={() => setEditando(c)} onExcluir={() => o.excluir(() => deleteCampo(c.id))} />
            </li>
          ),
        )}
      </ul>
      {campos.length === 0 && editando !== "novo" && (
        <p className="text-[0.8rem] text-[var(--ink-3)]">Nenhum campo ainda.</p>
      )}
      {o.erro && <p className="mt-2 text-[0.78rem] text-[var(--danger)]">{o.erro}</p>}
      <div className="mt-3">
        {editando === "novo" ? (
          <CampoForm onFechar={() => setEditando(null)} />
        ) : (
          <button onClick={() => setEditando("novo")} className={`${primario} flex items-center gap-1.5`}>
            <Plus size={14} /> Novo campo
          </button>
        )}
      </div>
    </Painel>
  );
}

function CampoForm({ campo, onFechar }: { campo?: Campo; onFechar: () => void }) {
  const [nome, setNome] = useState(campo?.nome ?? "");
  const [tipo, setTipo] = useState<TipoCampo>(campo?.tipo ?? "texto");
  const [opcoes, setOpcoes] = useState((campo?.opcoes ?? []).join("\n"));
  const [noCard, setNoCard] = useState(campo?.no_card ?? false);
  const [erro, setErro] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveCampo({ id: campo?.id, nome, tipo, opcoes: opcoes.split("\n"), no_card: noCard });
          if (r.error) setErro(r.error);
          else onFechar();
        });
      }}
      className="space-y-2 rounded-[10px] border border-[var(--sinal)] p-3"
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do campo" aria-label="Nome do campo" maxLength={60} required autoFocus className={input} />
        <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoCampo)} aria-label="Tipo do campo" className={input}>
          {TIPOS_CAMPO.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>
      {temOpcoes(tipo) && (
        <label className="block">
          <span className="mb-1 block text-[0.72rem] text-[var(--ink-3)]">Opções (uma por linha)</span>
          <textarea value={opcoes} onChange={(e) => setOpcoes(e.target.value)} rows={4} className={input} />
        </label>
      )}
      {campo && campo.tipo !== tipo && (
        <p className="text-[0.75rem] text-[var(--warning)]">Trocar o tipo pode deixar valores já preenchidos sem aparecer.</p>
      )}
      <div className="flex items-center gap-2">
        <label className="mr-auto flex items-center gap-1.5 text-[0.8rem] text-[var(--ink)]">
          <input type="checkbox" checked={noCard} onChange={(e) => setNoCard(e.target.checked)} className="accent-[var(--sinal)]" />
          Mostrar no card do Kanban
        </label>
        <button type="button" onClick={onFechar} className={secundario}>Cancelar</button>
        <button type="submit" disabled={pending} className={primario}>{pending ? "Salvando..." : "Salvar"}</button>
      </div>
      {erro && <p className="text-[0.78rem] text-[var(--danger)]">{erro}</p>}
    </form>
  );
}

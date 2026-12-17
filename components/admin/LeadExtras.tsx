"use client";

import { useState, useTransition } from "react";
import { ExternalLink } from "lucide-react";
import type { Lead } from "@/lib/db-leads";
import type { LeadPatch } from "./AdminLeads";
import { fmtCampo, type Campo, type Etiqueta } from "@/lib/lead-status";
import { updateLeadCampo, updateLeadEtiquetas } from "@/app/(admin)/admin/config-actions";
import { useConfig } from "./ConfigProvider";

const input =
  "w-full rounded-[8px] border border-[var(--line-2)] bg-[var(--surface)] px-2.5 py-1.5 text-[0.82rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]";

export function Chip({ e, ativa = true }: { e: Pick<Etiqueta, "nome" | "cor">; ativa?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.7rem] font-medium"
      style={
        ativa
          ? { background: `${e.cor}26`, borderColor: `${e.cor}66`, color: "var(--ink)" }
          : { borderColor: "var(--line-2)", color: "var(--ink-3)" }
      }
    >
      <span className="size-1.5 rounded-full" style={{ background: ativa ? e.cor : "var(--ink-3)" }} />
      {e.nome}
    </span>
  );
}

/** Etiquetas e campos marcados "no card", em formato compacto (card do Kanban). */
export function ResumoCard({ lead }: { lead: Lead }) {
  const { etiquetas, campos } = useConfig();
  const tags = etiquetas.filter((e) => lead.etiquetas?.includes(e.id));
  const linhas = campos
    .filter((c) => c.no_card)
    .map((c) => [c.nome, fmtCampo(c, (lead.campos ?? {})[c.id])] as const)
    .filter(([, v]) => v);
  if (!tags.length && !linhas.length) return null;
  return (
    <div className="mt-2 space-y-1.5">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map((e) => (
            <Chip key={e.id} e={e} />
          ))}
        </div>
      )}
      {linhas.map(([nome, v]) => (
        <p key={nome} className="truncate text-[0.72rem] text-[var(--ink-2)]">
          <span className="text-[var(--ink-3)]">{nome}:</span> {v}
        </p>
      ))}
    </div>
  );
}

/** Liga/desliga etiquetas da lead (ficha do contato). Salva a cada clique. */
export function EditorEtiquetas({ lead, onSaved }: { lead: Lead; onSaved?: (patch: LeadPatch) => void }) {
  const { etiquetas } = useConfig();
  const [sel, setSel] = useState<string[]>(lead.etiquetas ?? []);
  const [erro, setErro] = useState("");
  const [, start] = useTransition();

  if (!etiquetas.length)
    return <p className="text-[0.8rem] text-[var(--ink-3)]">Nenhuma etiqueta criada. Crie em Configurações.</p>;

  function toggle(id: string) {
    const antes = sel;
    const novo = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id];
    setSel(novo);
    setErro("");
    start(async () => {
      const r = await updateLeadEtiquetas(lead.id, novo);
      if (r.error) {
        setSel(antes);
        setErro(r.error);
      } else onSaved?.({ id: lead.id, etiquetas: novo });
    });
  }

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {etiquetas.map((e) => (
          <button key={e.id} type="button" onClick={() => toggle(e.id)} aria-pressed={sel.includes(e.id)}>
            <Chip e={e} ativa={sel.includes(e.id)} />
          </button>
        ))}
      </div>
      {erro && <p className="text-[0.75rem] text-[var(--danger)]">{erro}</p>}
    </>
  );
}

/** Todos os campos personalizados da lead, editáveis (ficha do contato). */
export function EditorCampos({ lead, onSaved }: { lead: Lead; onSaved?: (patch: LeadPatch) => void }) {
  const { campos } = useConfig();
  const [valores, setValores] = useState<Record<string, unknown>>(lead.campos ?? {});
  if (!campos.length)
    return <p className="text-[0.8rem] text-[var(--ink-3)]">Nenhum campo criado. Crie em Configurações.</p>;
  return (
    <div className="space-y-3">
      {campos.map((c) => (
        <CampoEditor
          key={c.id}
          campo={c}
          leadId={lead.id}
          valor={valores[c.id]}
          onSaved={(campos) => {
            setValores(campos);
            onSaved?.({ id: lead.id, campos });
          }}
        />
      ))}
    </div>
  );
}

function CampoEditor({
  campo: c,
  leadId,
  valor,
  onSaved,
}: {
  campo: Campo;
  leadId: string;
  valor: unknown;
  onSaved: (campos: Record<string, unknown>) => void;
}) {
  const [texto, setTexto] = useState(valor === undefined ? "" : String(valor));
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  function salvar(v: unknown) {
    setMsg("");
    start(async () => {
      const r = await updateLeadCampo(leadId, c.id, v);
      if (r.error) setMsg(r.error);
      else {
        onSaved(r.campos ?? {});
        setMsg("Salvo");
      }
    });
  }
  // Texto e número salvam ao sair do campo, só se mudou.
  const aoSair = () => {
    if (texto !== (valor === undefined ? "" : String(valor))) salvar(texto);
  };
  const pilula = (ativo: boolean) =>
    `rounded-full border px-2.5 py-1 text-[0.75rem] transition-colors ${
      ativo
        ? "border-[var(--sinal)] bg-[var(--sinal)] text-[var(--sinal-fg)]"
        : "border-[var(--line-2)] text-[var(--ink-2)] hover:text-[var(--ink)]"
    }`;

  let controle: React.ReactNode;
  switch (c.tipo) {
    case "texto_longo":
      controle = (
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} onBlur={aoSair} rows={3} maxLength={5000} className={input} />
      );
      break;
    case "numero":
    case "valor":
      controle = (
        <div className="flex items-center gap-1.5">
          {c.tipo === "valor" && <span className="text-[0.8rem] text-[var(--ink-3)]">R$</span>}
          <input
            type="number"
            step={c.tipo === "valor" ? "0.01" : "any"}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onBlur={aoSair}
            className={input}
          />
        </div>
      );
      break;
    case "data":
      controle = <input type="date" value={String(valor ?? "")} onChange={(e) => salvar(e.target.value)} className={input} />;
      break;
    case "lista":
      controle = (
        <select value={String(valor ?? "")} onChange={(e) => salvar(e.target.value)} className={input}>
          <option value="">—</option>
          {c.opcoes.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      );
      break;
    case "botoes":
      controle = (
        <div className="flex flex-wrap gap-1.5">
          {c.opcoes.map((o) => (
            <button key={o} type="button" onClick={() => salvar(valor === o ? "" : o)} aria-pressed={valor === o} className={pilula(valor === o)}>
              {o}
            </button>
          ))}
        </div>
      );
      break;
    case "multipla": {
      const sel = Array.isArray(valor) ? (valor as string[]) : [];
      controle = (
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {c.opcoes.map((o) => (
            <label key={o} className="flex items-center gap-1.5 text-[0.8rem] text-[var(--ink)]">
              <input
                type="checkbox"
                checked={sel.includes(o)}
                onChange={() => salvar(sel.includes(o) ? sel.filter((x) => x !== o) : [...sel, o])}
                className="accent-[var(--sinal)]"
              />
              {o}
            </label>
          ))}
        </div>
      );
      break;
    }
    case "sim_nao":
      controle = (
        <div className="flex gap-1.5">
          {[true, false].map((b) => (
            <button key={String(b)} type="button" onClick={() => salvar(valor === b ? "" : b)} aria-pressed={valor === b} className={pilula(valor === b)}>
              {b ? "Sim" : "Não"}
            </button>
          ))}
        </div>
      );
      break;
    case "link":
      controle = (
        <div className="flex items-center gap-1.5">
          <input type="url" value={texto} onChange={(e) => setTexto(e.target.value)} onBlur={aoSair} placeholder="https://" className={input} />
          {typeof valor === "string" && /^https?:\/\//i.test(valor) && (
            <a href={valor} target="_blank" rel="noopener noreferrer" aria-label="Abrir link" className="text-[var(--sinal)]">
              <ExternalLink size={15} />
            </a>
          )}
        </div>
      );
      break;
    default:
      controle = <input value={texto} onChange={(e) => setTexto(e.target.value)} onBlur={aoSair} maxLength={500} className={input} />;
  }

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[0.72rem] font-medium text-[var(--ink-3)]">{c.nome}</span>
        {(pending || msg) && (
          <span className={`text-[0.7rem] ${msg && msg !== "Salvo" ? "text-[var(--danger)]" : "text-[var(--ink-3)]"}`}>
            {pending ? "Salvando..." : msg}
          </span>
        )}
      </div>
      {controle}
    </div>
  );
}

"use client";

import { useEffect, useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import type { Lead } from "@/lib/db-leads";
import { useConfig } from "./ConfigProvider";
import { createLead } from "@/app/(admin)/admin/actions";

const input =
  "w-full rounded-[8px] border border-[var(--line-2)] bg-[var(--surface)] px-3 py-2 text-[0.85rem] text-[var(--ink)] outline-none focus:border-[var(--sinal)]";

/** Botão "Novo lead" + pop-up de cadastro manual. Usado em Leads e no Kanban. */
export function NovoLead({ onCreated }: { onCreated: (l: Lead) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-[8px] bg-[var(--sinal)] px-3 py-2 text-[0.78rem] font-medium text-[var(--sinal-fg)] hover:opacity-90"
      >
        <Plus size={14} /> Novo lead
      </button>
      {open && (
        <Modal
          onClose={() => setOpen(false)}
          onCreated={(l) => {
            onCreated(l);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

function Modal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (l: Lead) => void;
}) {
  const { etapas } = useConfig();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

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

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setError("");
    startTransition(async () => {
      const res = await createLead({
        nome: f.nome,
        empresa: f.empresa,
        whatsapp: f.whatsapp,
        email: f.email,
        nicho: f.nicho,
        cidade: f.cidade,
        observacoes: f.observacoes,
        status: f.status,
      });
      if (res.error || !res.lead) setError(res.error ?? "Erro ao criar o lead.");
      else onCreated(res.lead);
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      onClick={onClose}
      role="presentation"
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Novo lead"
        className="max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-[16px] border border-[var(--line-2)] bg-[var(--surface)] p-6 shadow-[var(--shadow-pop)]"
      >
        <div className="flex items-start justify-between">
          <p className="text-[0.95rem] font-semibold text-[var(--ink)]">Novo lead</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-[8px] p-1 text-[var(--ink-3)] hover:text-[var(--ink)]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Campo label="Nome *" className="col-span-2">
            <input name="nome" required autoFocus maxLength={200} className={input} />
          </Campo>
          <Campo label="Empresa" className="col-span-2">
            <input name="empresa" maxLength={200} className={input} />
          </Campo>
          <Campo label="WhatsApp">
            <input
              name="whatsapp"
              inputMode="tel"
              placeholder="(11) 98888-7777"
              maxLength={40}
              className={input}
            />
          </Campo>
          <Campo label="E-mail">
            <input name="email" type="email" maxLength={200} className={input} />
          </Campo>
          <Campo label="Nicho">
            <input name="nicho" maxLength={200} className={input} />
          </Campo>
          <Campo label="Cidade">
            <input name="cidade" maxLength={200} className={input} />
          </Campo>
          <Campo label="Etapa" className="col-span-2">
            <select name="status" defaultValue={etapas[0]?.slug} className={input}>
              {etapas.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.nome}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Observações" className="col-span-2">
            <textarea name="observacoes" rows={3} maxLength={5000} className={input} />
          </Campo>
        </div>
        <p className="mt-2 text-[0.72rem] text-[var(--ink-3)]">
          Número estrangeiro: comece com + e o código do país.
        </p>

        {error && (
          <p className="mt-3 rounded-[10px] bg-[var(--danger-bg)] px-3 py-2 text-[0.8rem] text-[var(--danger)]">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[8px] px-3 py-2 text-[0.8rem] text-[var(--ink-2)] hover:text-[var(--ink)]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-[8px] bg-[var(--sinal)] px-4 py-2 text-[0.8rem] font-medium text-[var(--sinal-fg)] hover:opacity-90 disabled:opacity-50"
          >
            {pending ? "Salvando..." : "Criar lead"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Campo({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[0.72rem] font-medium uppercase tracking-wide text-[var(--ink-2)]">
        {label}
      </span>
      {children}
    </label>
  );
}

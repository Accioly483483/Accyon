"use client";

import { useEffect, useRef } from "react";

/* Pop-up com <dialog> nativo: foco preso dentro, Esc fecha, fundo escurecido.
   Abre com qualquer elemento [data-abre="<id>"] da página; fecha no X ou clicando fora. */
export function Popup({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    const abrir = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest(`[data-abre="${id}"]`) && !dlg.open) {
        dlg.showModal();
        document.documentElement.style.overflow = "hidden";
      }
    };
    const fechou = () => (document.documentElement.style.overflow = "");
    const fora = (e: MouseEvent) => {
      if (e.target === dlg) dlg.close(); // clique no fundo (fora da caixa)
    };
    document.addEventListener("click", abrir);
    dlg.addEventListener("close", fechou);
    dlg.addEventListener("click", fora);
    return () => {
      document.removeEventListener("click", abrir);
      dlg.removeEventListener("close", fechou);
      dlg.removeEventListener("click", fora);
    };
  }, [id]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-titulo`}
      className="m-auto w-[calc(100%-24px)] max-w-lg border border-line-2 bg-surface p-0 text-ink backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="max-h-[94svh] overflow-y-auto p-4 md:p-7">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 id={`${id}-titulo`} className="text-[1.3rem] font-medium leading-tight text-ink">
            {titulo}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Fechar"
            className="grid h-10 w-10 flex-none place-items-center rounded-full border border-line-2 text-ink-2 transition-colors hover:text-ink"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

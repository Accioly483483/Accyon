"use client";

import { useRef, useState } from "react";

/* PROVA-004: grade de prints de depoimento; clique amplia, setas/teclado passam, Esc fecha.
   Só prints reais, com autorização do cliente. Sem `src` a caixa mostra a pendência. */
export type Print = { src?: string; legenda: string };

export function Depoimentos({ prints }: { prints: Print[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const ir = (n: number) => setI((n + prints.length) % prints.length);

  const caixa = (p: Print, grande = false) =>
    p.src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={p.src} alt={`Depoimento: ${p.legenda}`} className="block w-full" />
    ) : (
      <div className={`grid aspect-[3/4] place-items-center bg-[#0b141a] p-4 text-center ${grande ? "w-[min(360px,80vw)]" : ""}`}>
        <mark className="bg-[#b5851f] px-1 text-legenda text-bg">[PENDENTE: print do depoimento]</mark>
      </div>
    );

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {prints.map((p, n) => (
          <button
            key={n}
            type="button"
            onClick={() => {
              setI(n);
              dlg.current?.showModal();
            }}
            className="flex cursor-zoom-in flex-col overflow-hidden rounded-xl bg-surface text-left transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(12,152,222,.25)] focus-visible:-translate-y-1"
          >
            {caixa(p)}
            <span className="px-3 py-2.5 text-legenda text-ink-2">{p.legenda}</span>
          </button>
        ))}
      </div>

      <dialog
        ref={dlg}
        aria-label="Depoimento ampliado"
        onClick={(e) => {
          if (e.target === dlg.current) dlg.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") ir(i - 1);
          if (e.key === "ArrowRight") ir(i + 1);
        }}
        className="m-0 h-full max-h-none w-full max-w-none cursor-zoom-out place-items-center bg-transparent p-6 backdrop:bg-black/90 open:grid"
      >
        <div className="w-[min(360px,80vw)] cursor-default overflow-hidden rounded-xl shadow-[0_0_60px_rgba(12,152,222,.3)]">
          {caixa(prints[i], true)}
          <p className="bg-surface px-3 py-2.5 text-legenda text-ink-2">{prints[i].legenda}</p>
        </div>
        {[
          [-1, "Anterior", "‹", "left-5"],
          [1, "Próximo", "›", "right-5"],
        ].map(([d, rot, s, lado]) => (
          <button
            key={rot}
            type="button"
            aria-label={rot as string}
            onClick={() => ir(i + (d as number))}
            className={`fixed top-1/2 ${lado} grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-3xl leading-none text-white`}
          >
            {s}
          </button>
        ))}
      </dialog>
    </>
  );
}

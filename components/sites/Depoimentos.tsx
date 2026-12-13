"use client";

import { useEffect, useRef, useState } from "react";

/* PROVA-015: esteira de depoimentos de ponta a ponta, anda devagar
   e some nas bordas; só pausa enquanto um print está ampliado. Cada card traz quem é e o print real (clique amplia; setas/teclado passam).
   Só prints reais, com autorização do cliente. Sem `src` o card mostra a pendência. */
export type Print = { src?: string; nome: string; sobre?: string };

export function Depoimentos({ prints }: { prints: Print[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const [anda, setAnda] = useState(false);
  const [aberto, setAberto] = useState(false); // só o clique (print ampliado) pausa a esteira
  const ir = (n: number) => setI((n + prints.length) % prints.length);

  // Só anda (e clona) com movimento permitido; começa depois do load.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const liga = () => setAnda(true);
    if (document.readyState === "complete") liga();
    else addEventListener("load", liga, { once: true });
    return () => removeEventListener("load", liga);
  }, []);

  const print = (p: Print, grande = false) =>
    p.src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={p.src} alt={`Depoimento de ${p.nome}`} width={720} height={1280} loading="lazy" className="block h-auto w-full" />
    ) : (
      <div className={`grid aspect-[3/4] place-items-center bg-[#0b141a] p-4 text-center ${grande ? "w-[min(360px,80vw)]" : ""}`}>
        <mark className="bg-[#b5851f] px-1 text-legenda text-bg">[PENDENTE: print do depoimento]</mark>
      </div>
    );

  // Clonados uma vez: o trilho anda -50% e emenda sem salto (pr = gap).
  const cards = anda ? [...prints, ...prints] : prints;

  return (
    <>
      <div
        role="region"
        aria-label="Depoimentos"
        className="relative left-1/2 w-screen -translate-x-1/2 overflow-x-auto [mask-image:linear-gradient(90deg,transparent,rgba(0,0,0,.35)_7%,#000_22%,#000_78%,rgba(0,0,0,.35)_93%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div
          style={anda ? { animationName: "dp-esteira", animationDuration: `${Math.max(50, prints.length * 10)}s`, animationTimingFunction: "linear", animationIterationCount: "infinite", animationPlayState: aberto ? "paused" : "running" } : undefined}
          className="flex w-max items-stretch gap-5 py-1.5 pr-5"
        >
          {cards.map((p, n) => {
            const clone = n >= prints.length;
            return (
              <button
                key={n}
                type="button"
                aria-hidden={clone || undefined}
                tabIndex={clone ? -1 : undefined}
                onClick={() => {
                  setI(n % prints.length);
                  setAberto(true);
                  dlg.current?.showModal();
                }}
                className="flex w-[min(300px,74vw)] flex-none cursor-zoom-in flex-col rounded-[18px] border border-[rgba(12,152,222,.28)] bg-[linear-gradient(180deg,rgba(12,152,222,.07),rgba(255,255,255,.02))] p-4 text-left transition-shadow duration-200 hover:shadow-[0_8px_32px_rgba(12,152,222,.22)]"
              >
                <span className="mb-3.5 flex items-center gap-3">
                  <span aria-hidden className="grid h-12 w-12 flex-none place-items-center rounded-full border-2 border-sinal bg-[linear-gradient(160deg,#5cc3f2,#0c98de)] text-lg font-bold text-bg">
                    {p.nome.startsWith("[") ? "?" : p.nome[0]}
                  </span>
                  <span className="min-w-0">
                    <b className="block text-[15px] text-ink">{p.nome}</b>
                    {p.sobre && <span className="line-clamp-2 text-[14px] leading-snug text-ink-2">{p.sobre}</span>}
                  </span>
                </span>
                <span className="block overflow-hidden rounded-xl">{print(p)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <dialog
        ref={dlg}
        aria-label="Depoimento ampliado"
        onClose={() => setAberto(false)}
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
          {print(prints[i], true)}
          <p className="bg-surface px-3 py-2.5 text-legenda text-ink-2">
            {[prints[i].nome, prints[i].sobre].filter(Boolean).join(" · ")}
          </p>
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

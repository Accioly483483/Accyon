"use client";

import { useEffect, useRef, useState } from "react";

// Desktop: tela virtual de 1280x720 reduzida para caber na coluna (layout de desktop real).
// Celular: 390x640 em tamanho real.
const DESK = { w: 1280, h: 720 };
const CEL = { w: 390, h: 640 };

// Demo ao vivo de uma entrada da biblioteca.
// sandbox="allow-scripts" sem allow-same-origin: o HTML roda isolado, sem acesso à sessão nem ao painel.
export function DemoFrame({ html, titulo }: { html: string; titulo: string }) {
  const [rodada, setRodada] = useState(0);
  const [celular, setCelular] = useState(false);
  const [escala, setEscala] = useState(1);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setEscala(Math.min(1, e.contentRect.width / DESK.w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const btn = (ativo: boolean) =>
    `rounded-full border px-3 py-1 text-[0.78rem] transition-colors ${
      ativo
        ? "border-[var(--ink)] bg-[var(--surface-3)] text-[var(--ink)]"
        : "border-[var(--line-2)] text-[var(--ink-2)] hover:text-[var(--ink)]"
    }`;

  const t = celular ? CEL : DESK;
  const e = celular ? 1 : escala;

  return (
    <section className="mt-6">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="mr-auto font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[var(--ink-2)]">Demo ao vivo</span>
        <button type="button" className={btn(!celular)} onClick={() => setCelular(false)}>Desktop</button>
        <button type="button" className={btn(celular)} onClick={() => setCelular(true)}>Celular</button>
        <button type="button" className={btn(false)} onClick={() => setRodada((r) => r + 1)}>↻ Reiniciar</button>
      </div>
      <div ref={caixa} className="overflow-hidden rounded-[12px] border border-[var(--line)] bg-black">
        <div className="mx-auto" style={{ width: t.w * e, height: t.h * e }}>
          <iframe
            key={`${rodada}-${celular}`}
            title={`Demo: ${titulo}`}
            srcDoc={html}
            sandbox="allow-scripts"
            className="block origin-top-left border-0"
            style={{ width: t.w, height: t.h, transform: e < 1 ? `scale(${e})` : undefined }}
          />
        </div>
      </div>
    </section>
  );
}

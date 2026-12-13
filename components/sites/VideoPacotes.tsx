"use client";

import { useEffect, useRef, useState } from "react";

/* Vídeo do Matheus explicando os 3 pacotes. No fim ele diz "clica no botão que acabou de aparecer
   aqui embaixo": o botão surge aos 60 s (ou ao terminar) e abre o formulário.
   Botão = CTA da OFERTA-010 (xq-cta: ciano, 60 px, raio 8, reflexo que passa a cada 4,2 s),
   na largura do vídeo. */
const APARECE_EM = 60;

export function VideoPacotes() {
  const [botao, setBotao] = useState(false);
  const brilho = useRef<HTMLSpanElement>(null);

  // Reflexo medido na OFERTA-010: atravessa em 22% de 4,2 s e espera; só depois que o botão aparece.
  useEffect(() => {
    if (!botao || !brilho.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = brilho.current.animate(
      [
        { transform: "translateX(-200%) skewX(-20deg)" },
        { transform: "translateX(520%) skewX(-20deg)", offset: 0.22 },
        { transform: "translateX(520%) skewX(-20deg)" },
      ],
      { duration: 4200, delay: 700, iterations: Infinity, easing: "cubic-bezier(.77,0,.175,1)" },
    );
    return () => a.cancel();
  }, [botao]);

  return (
    <div className="mx-auto flex max-w-[380px] flex-col items-center">
      <video
        controls
        playsInline
        preload="none"
        poster="/sites/video-pacotes.jpg"
        width={720}
        height={1278}
        onTimeUpdate={(e) => {
          if (!botao && e.currentTarget.currentTime >= APARECE_EM) setBotao(true);
        }}
        onEnded={() => setBotao(true)}
        className="block aspect-[720/1278] h-auto w-full rounded-2xl border border-line-2 bg-black shadow-[0_0_60px_rgba(12,152,222,.18)]"
      >
        <source src="/sites/video-pacotes.mp4" type="video/mp4" />
      </video>
      {/* fechado não ocupa espaço (grid 0fr → 1fr) */}
      <div
        className={`grid w-full transition-all duration-700 ${botao ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"}`}
        aria-hidden={!botao}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pt-6">
            <button
              type="button"
              data-abre="form"
              data-cta="video"
              tabIndex={botao ? undefined : -1}
              className="relative flex min-h-[60px] w-full items-center justify-center overflow-hidden rounded-[8px] bg-[#00E5FF] px-4 py-[18px] sm:px-9 text-[16px] font-extrabold uppercase leading-[1.2] tracking-[.02em] text-[#0B0B0B] transition-transform duration-[140ms] ease-[cubic-bezier(.23,1,.32,1)] active:scale-[.97]"
            >
              <span
                ref={brilho}
                aria-hidden
                className="absolute left-0 top-[-50%] h-[200%] w-[28%] bg-white/35 [transform:translateX(-200%)_skewX(-20deg)]"
              />
              <span className="relative">Quero a experiência completa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

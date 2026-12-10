"use client";

import { useEffect, useRef, useState } from "react";

const W = 1280;
const H = 720;

// Miniatura ao vivo: tela 1280x720 reduzida ao tamanho do card.
// Só existe enquanto o card está perto da tela (monta/desmonta), para não rodar dezenas de demos juntos.
export function DemoThumb({ src, titulo }: { src: string; titulo: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);
  const [escala, setEscala] = useState(0.3);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { rootMargin: "200px 0px" });
    const ro = new ResizeObserver(([e]) => setEscala(e.contentRect.width / W));
    io.observe(el);
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={caixa} className="relative aspect-video overflow-hidden bg-black">
      {visivel && (
        <iframe
          src={src}
          title={`Demo: ${titulo}`}
          sandbox="allow-scripts"
          loading="lazy"
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          // +20px: a barra de rolagem do demo fica fora da área visível do card
          style={{ width: W + 20, height: H, transform: `scale(${escala})` }}
        />
      )}
    </div>
  );
}

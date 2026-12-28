"use client";

import { useEffect, useRef } from "react";
import { EspecialistaButton } from "./EspecialistaButton";
import s from "./HeroIris.module.css";

/* HERO-008 da Biblioteca, em azul Accyon: parado, a pessoa cobre a palavra "você". Com a tela presa
   por 200svh de rolagem, a lente acende, a pessoa recua e revela a palavra, e uma onda azul nasce
   atrás da cabeça, cobre o fundo e sai pelas bordas, devolvendo a tela escura. O título muda de cor dentro da íris porque há uma
   cópia dele recortada pelo mesmo círculo. Imagens: /hero/matheus.webp (recorte) e
   /hero/lente.webp (só a lente azul, mesmo enquadramento). */

// Centro da cabeça, de onde a íris nasce, em fração da imagem (x repetido no CSS, em .figura).
const CABECA = { x: 0.497, y: 0.3 };

const limita = (v: number) => Math.min(1, Math.max(0, v));
const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function Titulo() {
  return (
    <>
      Sua marca <br />
      comunicando <br />
      <span className={s.voce}>você.</span>
    </>
  );
}

export function HeroIris() {
  const secao = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const figura = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sec = secao.current!;
    const pal = palco.current!;
    const fig = figura.current!;
    const quadro = () => {
      const topo = sec.getBoundingClientRect().top;
      const p = limita(-topo / Math.max(1, sec.offsetHeight - pal.offsetHeight));
      pal.style.setProperty("--recuo", suave(limita((p - 0.05) / 0.4)).toFixed(4));
      const P = pal.getBoundingClientRect();
      const F = fig.getBoundingClientRect();
      const x = F.left - P.left + F.width * CABECA.x;
      const y = F.top - P.top + F.height * CABECA.y;
      const cobre = Math.hypot(Math.max(x, P.width - x), Math.max(y, P.height - y)) * 1.02;
      const r = suave(limita((p - 0.15) / 0.45)); // borda de fora da onda
      const furo = suave(limita((p - 0.48) / 0.44)); // borda de dentro: o escuro volta
      pal.style.setProperty("--x", `${x.toFixed(1)}px`);
      pal.style.setProperty("--y", `${y.toFixed(1)}px`);
      pal.style.setProperty("--r", `${(cobre * r).toFixed(1)}px`);
      pal.style.setProperty("--furo", `${(cobre * furo).toFixed(1)}px`);
      pal.style.setProperty("--lente", suave(limita(p / 0.2)).toFixed(3));
      pal.toggleAttribute("data-azul", r > 0.6 && furo < 0.75);
    };
    quadro();
    addEventListener("scroll", quadro, { passive: true });
    addEventListener("resize", quadro);
    return () => {
      removeEventListener("scroll", quadro);
      removeEventListener("resize", quadro);
    };
  }, []);

  return (
    <section ref={secao} className={`${s.secao} -mt-16 md:-mt-20`}>
      <div ref={palco} className={s.palco}>
        <h1 className={s.titulo}>
          <Titulo />
        </h1>
        <div aria-hidden className={s.iris} />
        <div aria-hidden className={`${s.titulo} ${s.dentro}`}>
          <Titulo />
        </div>
        <div ref={figura} aria-hidden className={s.figura}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero/matheus.webp" alt="" width={765} height={712} fetchPriority="high" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero/lente.webp" alt="" width={765} height={712} className={s.lente} />
        </div>
        <div className={s.rodape}>
          <p className={s.sub}>
            Estruturação de Processos Comerciais, Redes Sociais e Vendas.
          </p>
          <div className={s.acoes}>
            <EspecialistaButton arrow className="font-semibold" />
          </div>
        </div>
      </div>
    </section>
  );
}

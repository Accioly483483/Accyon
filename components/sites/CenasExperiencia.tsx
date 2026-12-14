"use client";

import { useEffect, useRef } from "react";
import { Caveat } from "next/font/google";
import h from "./hero-exp.module.css";

/* Cenas que seguem a espiral no palco da /sua-experiencia (todas no mesmo fundo do hero). */

const mao = Caveat({ subsets: ["latin"], weight: ["600"], display: "swap" });

/* COMP-019 (Biblioteca) em azul: título com sublinhado à mão e 2 bilhetes manuscritos com seta
   que se desenha até o título. Sem botão, sem "preço de exemplo" e sem frase de apoio (pedido do
   Matheus). Tempos medidos da ficha; a coreografia toca cada vez que a cena entra. */
export function Anotacoes({ on }: { on: boolean }) {
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = raiz.current!;
    if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const MAO = "cubic-bezier(.55,.06,.25,1)",
      SUAVE = "cubic-bezier(.22,.61,.36,1)",
      SAI = "cubic-bezier(.16,1,.3,1)";
    const anims: Animation[] = [];
    const desenha = (p: SVGPathElement, delay: number, dur: number, easing = MAO) => {
      const L = Math.ceil(p.getTotalLength()) + 2;
      p.style.strokeDasharray = `${L} ${L}`;
      anims.push(p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { delay, duration: dur, easing, fill: "both" }));
    };
    const surge = (e: Element, delay: number) =>
      anims.push(
        e.animate([{ opacity: 0, transform: "translateY(10px) scale(.86)" }, { opacity: 1, transform: "none" }], {
          delay,
          duration: 800,
          easing: SAI,
          fill: "both",
        }),
      );
    // ficha conta do início da página; aqui a cena começa no 0, então tudo adianta 900 ms
    const D = -900;
    desenha(el.querySelector(`.${h.anGr} path`)!, 1150 + D, 1000);
    const T = [
      [1650, 1950, 1150, 3020, 280],
      [1850, 2150, 600, 2700, 240],
    ];
    el.querySelectorAll(`.${h.nota}`).forEach((n, i) => {
      const [tx, c, dc, cab, dcab] = T[i];
      surge(n.querySelector(`.${h.notaTx}`)!, tx + D);
      desenha(n.querySelector("path:first-of-type")!, c + D, dc);
      desenha(n.querySelector("path:last-of-type")!, cab + D, dcab, SUAVE);
    });
    return () => anims.forEach((a) => a.cancel());
  }, [on]);

  return (
    <div ref={raiz} className={`${h.cena} ${h.anot} ${mao.className}`} data-on={on || undefined} aria-hidden={!on}>
      <div className={h.anPalco}>
        <h2 className={h.anT}>
          Seu site pronto
          <br />
          em{" "}
          <span className={h.anGr}>
            poucos dias
            <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden>
              <path d="M4 13 C 70 6, 160 4, 296 11" />
            </svg>
          </span>
          .
        </h2>
        {/* "feito sob medida": acima à direita, seta desce até o título */}
        <div className={`${h.nota} ${h.n1}`} aria-hidden>
          <span className={h.notaTx}>
            feito
            <br />
            sob medida
          </span>
          <svg viewBox="0 0 150 210" preserveAspectRatio="none">
            <path d="M78 74 C 90 96, 114 104, 110 130 C 106 156, 76 160, 78 142 C 80 126, 108 130, 100 160 C 94 182, 58 190, 30 200" />
            <path d="M44 196 Q 37 198 30 200.5 Q 30.5 193 33.5 186" />
          </svg>
        </div>
        {/* "sem mensalidade": abaixo à esquerda, seta sobe até "Seu site pronto" */}
        <div className={`${h.nota} ${h.n3}`} aria-hidden>
          <span className={h.notaTx}>
            sem
            <br />
            mensalidade
          </span>
          <svg viewBox="0 0 170 150" preserveAspectRatio="none">
            <path d="M96 92 C 112 74, 118 52, 108 34 C 100 20, 92 14, 86 8" />
            <path d="M98 10 Q 92 9 86 7.5 Q 85.5 13 87 19" />
          </svg>
        </div>
      </div>
      <p className={h.vh}>Seu site pronto em poucos dias: feito sob medida e sem mensalidade.</p>
    </div>
  );
}

/* MOTION-037 (Biblioteca): as duas partes da frase chegam de lados opostos e se encontram.
   Entrada e saída vêm das variáveis --fe e --fs que o hero escreve no palco pela rolagem. */
export function Frase() {
  return (
    <div className={`${h.cena} ${h.frase}`}>
      <h2 className={h.fraseT}>
        <span className={h.fraseA}>Seu painel</span> <span className={h.fraseB}>junto de seu Site.</span>
      </h2>
    </div>
  );
}

/* Vídeo do painel: 640x360 no computador, 360x640 no celular (sem áudio). Toca uma vez quando a
   cena entra e para no último quadro; começa a carregar quando a cena anterior começa. */
export function Painel({ on, carrega }: { on: boolean; carrega: boolean }) {
  const des = useRef<HTMLVideoElement>(null);
  const cel = useRef<HTMLVideoElement>(null);
  const atual = () => (matchMedia("(min-width: 900px)").matches ? des.current! : cel.current!);
  useEffect(() => {
    if (carrega && atual().preload === "none") {
      atual().preload = "auto";
      atual().load();
    }
  }, [carrega]);
  useEffect(() => {
    const v = atual();
    if (on && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.currentTime = 0;
      v.play().catch(() => {});
    } else v.pause();
  }, [on]);
  return (
    <div className={`${h.cena} ${h.painel}`} data-on={on || undefined}>
      <video ref={des} className={h.painelDes} muted playsInline preload="none" poster="/sites/experiencia/painel-desktop.jpg" width={640} height={360}>
        <source src="/sites/experiencia/painel-desktop.mp4" type="video/mp4" />
      </video>
      <video ref={cel} className={h.painelCel} muted playsInline preload="none" poster="/sites/experiencia/painel-mobile.jpg" width={360} height={640}>
        <source src="/sites/experiencia/painel-mobile.mp4" type="video/mp4" />
      </video>
    </div>
  );
}

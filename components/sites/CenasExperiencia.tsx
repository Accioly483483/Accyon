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
        {/* alvo: caixa do tamanho exato do título; as notas se prendem às bordas dele */}
        <div className={h.anAlvo}>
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
          {/* "feito sob medida": à direita, seta desce e aponta para a borda direita do título */}
          <div className={`${h.nota} ${h.n1}`} aria-hidden>
            <span className={h.notaTx}>
              feito
              <br />
              sob medida
            </span>
            <svg viewBox="0 0 150 150">
              <path d="M92 62 C 96 92, 70 112, 14 112" />
              <path d="M27 103 Q 20 108 13.5 112 Q 20 116.5 27 121" />
            </svg>
          </div>
          {/* "sem mensalidade": à esquerda, seta sobe e aponta para "Seu site pronto" */}
          <div className={`${h.nota} ${h.n3}`} aria-hidden>
            <span className={h.notaTx}>
              sem
              <br />
              mensalidade
            </span>
            <svg viewBox="0 0 150 150">
              <path d="M58 92 C 52 62, 84 40, 136 40" />
              <path d="M123 31 Q 130 35.5 136.5 40 Q 130 44.5 123 49" />
            </svg>
          </div>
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

/* HERO-011 (Biblioteca): pilha de cartas 9:16 que perde uma carta de cada vez (jogada para os
   lados), e as que sobram, junto com as descartadas, viram um anel elíptico que gira em volta da
   frase central. Medidas da ficha; o progresso (0..1) vem de fora em prog.current[indice].
   Ordem: 1, 3, 2 e 9 saem primeiro (escolha do Matheus); depois 4, 5, 6, 7, 8 e 10. */
const CARTAS = [1, 3, 2, 9, 4, 5, 6, 7, 8, 10];
const FASES = 6.6;
const ss = (t: number) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const DY = [0, 15, 32, 48.5, 68.5, 86];
const DS = [1, 0.954, 0.89, 0.83, 0.738, 0.68];

export function Cartas({ prog, indice }: { prog: React.MutableRefObject<number[]>; indice: number }) {
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = raiz.current!;
    const cartas = [...el.querySelectorAll<HTMLElement>(`.${h.carta}`)];
    const centro = el.querySelector<HTMLElement>(`.${h.cartasCentro}`)!;
    let raf = 0,
      ant = -1,
      L = 0,
      t0 = performance.now();
    const pinta = () => {
      const P = L * FASES;
      const W = el.clientWidth,
        H = el.clientHeight;
      const cw = cartas[0].offsetWidth;
      const s = W < 768 ? W / 440 : Math.min(W / 960, H / 650, 1.8);
      // entrada da pilha enquanto o painel sai
      const ent = ss(P / 0.35);
      el.style.opacity = String(ent);
      const fora = Math.min(4, Math.max(0, P - 0.35) / 0.6); // 4 cartas descartadas
      const anel = ss((P - 2.8) / 1.2),
        giro = ss((P - 4) / (FASES - 4)) * ((Math.PI * 5) / 6);
      cartas.forEach((c, i) => {
        let x = 0,
          y: number,
          e: number,
          rot = 0,
          op = 1;
        if (i < 4 && fora > i) {
          const t = Math.min(1, fora - i),
            lado = i % 2 ? 1 : -1;
          x = lado * (W / 2 + cw * 0.8) * ss(t);
          y = -cw * 0.12 * Math.sin(t * Math.PI);
          e = 1;
          rot = lado * 18 * ss(t);
          op = 1 - ss((t - 0.75) / 0.25);
        } else {
          const prof = Math.max(0, i - fora),
            n = Math.min(4, Math.floor(prof)),
            f = ss(prof - n);
          y = (mix(DY[n], DY[n + 1], f) * cw) / 390;
          e = mix(DS[n], DS[n + 1], f);
          op = prof > 4 ? 1 - Math.min(1, prof - 4) : 1;
        }
        // anel: carta 9:16 encolhe para 96 x s px de largura
        const a = (i / cartas.length) * Math.PI * 2 + giro,
          ax = 261 * Math.cos(a) * s,
          ay = 202.5 * Math.sin(a) * s;
        x = mix(x, ax, anel);
        y = mix(y, ay, anel);
        e = mix(e, (96 * s) / cw, anel);
        rot = mix(rot, 0, anel);
        op = mix(op, 1, anel);
        c.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotate(${rot}deg) scale(${e})`;
        c.style.opacity = String(op);
        c.style.zIndex = String(20 - i);
      });
      centro.style.opacity = String(ss((anel - 0.65) / 0.35));
      centro.style.setProperty("--s", String(s));
      centro.style.transform = `scale(${mix(0.72, 1, ss((anel - 0.65) / 0.35))})`;
    };
    const quadro = (t: number) => {
      const dt = Math.min(t - t0, 100);
      t0 = t;
      const alvo = prog.current[indice];
      L += (alvo - L) * (1 - Math.pow(0.9, dt / 16.67)); // suaviza a rolagem
      if (Math.abs(alvo - L) < 1e-4) L = alvo;
      if (L !== ant) {
        pinta();
        ant = L;
      }
      raf = requestAnimationFrame(quadro);
    };
    const ro = new ResizeObserver(pinta);
    ro.observe(el);
    raf = requestAnimationFrame(quadro);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [prog, indice]);

  return (
    <div ref={raiz} className={h.cartas}>
      {CARTAS.map((n) => (
        <div key={n} className={h.carta}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/sites/experiencia/cartas/carta-${n}.webp`} alt="" loading="eager" width={540} height={960} />
        </div>
      ))}
      <div className={h.cartasCentro}>
        <h2>
          Suas imagens
          <br />
          geradas
        </h2>
      </div>
    </div>
  );
}

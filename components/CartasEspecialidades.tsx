"use client";

import { useEffect, useRef } from "react";
import { ESPECIALIDADES, type Especialidade } from "@/content/especialidades";
import s from "./CartasEspecialidades.module.css";

/* HERO-011 da Biblioteca, só a fase da pilha (sem o anel): a tela fica presa e a rolagem joga uma
   carta de cada vez para os lados, alternando; a última fica. Cartas verticais, uma por especialidade. */

const DESCARTES = ESPECIALIDADES.length - 1;
// Degraus da pilha por profundidade: deslocamento (fração da largura da carta) e escala.
const DY = [0, 0.035, 0.068, 0.098, 0.125, 0.15];
const DS = [1, 0.94, 0.88, 0.82, 0.76, 0.7];

const limita = (v: number) => Math.min(1, Math.max(0, v));
const ss = (t: number) => ((t = limita(t)), t * t * (3 - 2 * t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Imagens em /public/cartas (864 x 950). Processos comerciais ainda não tem: usa o desenho do funil.
const IMAGEM: Partial<Record<Especialidade, string>> = {
  "Redes Sociais": "redes-sociais",
  "Identidade Visual": "identidade-visual",
  "Criação de Sites": "criacao-de-sites",
  "Landing pages": "landing-pages",
  "Páginas de Venda": "paginas-de-venda",
  "Construção de sistemas": "construcao-de-sistemas",
  "Ferramentas sob medida": "ferramentas-sob-medida",
};

export function CartasEspecialidades() {
  const secao = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const pilha = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sec = secao.current!;
    const cartas = [...pilha.current!.children] as HTMLElement[];
    const quadro = () => {
      const R = sec.getBoundingClientRect();
      const p = limita(-R.top / Math.max(1, sec.offsetHeight - palco.current!.offsetHeight));
      const fora = limita((p - 0.04) / 0.88) * DESCARTES; // cartas já descartadas (contínuo)
      const cw = cartas[0].offsetWidth;
      cartas.forEach((c, i) => {
        let x = 0,
          y: number,
          e = 1,
          rot = 0,
          op = 1;
        if (fora > i) {
          const t = Math.min(1, fora - i);
          const lado = i % 2 ? 1 : -1;
          x = lado * (R.width / 2 + cw * 0.8) * ss(t);
          y = -cw * 0.12 * Math.sin(t * Math.PI);
          rot = lado * 18 * ss(t);
          op = 1 - ss((t - 0.75) / 0.25);
        } else {
          const prof = i - fora;
          const n = Math.min(4, Math.floor(prof));
          const f = ss(prof - n);
          y = mix(DY[n], DY[n + 1], f) * cw;
          e = mix(DS[n], DS[n + 1], f);
          op = prof > 4 ? 1 - Math.min(1, prof - 4) : 1;
        }
        c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${e.toFixed(4)})`;
        c.style.opacity = op.toFixed(3);
      });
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
    <section ref={secao} className={s.secao}>
      <div ref={palco} className={s.palco}>
        <h2 className={`${s.titulo} text-titulo font-medium text-ink`}>
          O movimento que falta é o <span className="text-sinal">passo</span> que você ainda não deu.
        </h2>
        <ul ref={pilha} className={s.pilha}>
          {ESPECIALIDADES.map((nome, i) => (
            <li key={nome} className={s.carta} style={{ zIndex: ESPECIALIDADES.length - i }}>
              {IMAGEM[nome] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/cartas/${IMAGEM[nome]}.webp`}
                  alt=""
                  width={864}
                  height={950}
                  loading="lazy"
                  className={s.imagem}
                />
              ) : (
                <svg viewBox="0 0 200 150" aria-hidden className={s.desenho}>
                  <path d="M24 18h152l-20 26H44zM51 53h98l-18 26H69z" />
                  <path className={s.a} d="M76 88h48l-14 22H90z" />
                  <path d="M100 118v18M92 129l8 8 8-8" />
                </svg>
              )}
              <span className={s.nome}>{nome}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

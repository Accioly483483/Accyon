"use client";

import { useEffect, useRef, useState } from "react";
import h from "./hero-exp.module.css";
import { EspiralCards } from "./EspiralCards";

/* HERO-015 da Biblioteca, em azul Accyon: linhas de fluxo em canvas, chão em grade que avança,
   título palavra a palavra, botão com reflexo e, no lugar da foto, uma sequência no scroll: o hero
   fica preso e cada trecho de rolagem troca um quadro do gesto "vem cá" (fotos x move 1 a 7).
   Depois do último quadro: a pessoa sai, depois as palavras saem (próxima animação vem em seguida).
   O botão "Iniciar" toca a mesma sequência sozinho, rolando a página. */

const ANTES = ["Sua", "experiência", "começa"];

// Fotos "x move 1" a "x move 7" (imagens/): x1 = move 1; x2, x4, x6 = move 2; x3, x5, x7 = move 4
// (idênticas byte a byte). Só 3 arquivos, a sequência alterna o gesto.
const ARQS = [1, 2, 4];
const SEQ = [1, 2, 4, 2, 4, 2, 4];
const SAI_FOTO = SEQ.length; // etapa em que a pessoa sai
const SAI_TEXTO = SEQ.length + 1; // etapa em que as palavras saem
const ETAPAS = SEQ.length + 2;
const PASSO = 38; // svh de rolagem por etapa
const MS_ETAPA = 320; // ritmo do "Iniciar"
const ESPIRAL = 320; // svh de rolagem da espiral de cards (MOTION-047), depois das etapas do hero
const MS_ESPIRAL = 6500; // duração da espiral no "Iniciar"
// fração do trilho ocupada pelas etapas do hero (o resto é da espiral)
const FR_HERO = ((ETAPAS - 1) * PASSO) / ((ETAPAS - 1) * PASSO + ESPIRAL);
export function HeroExperiencia() {
  const raiz = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const [vivo, setVivo] = useState(false);
  const rafAuto = useRef(0);
  const espiral = useRef(0); // progresso alvo da espiral (0..1)
  const [q, setQ] = useState(0); // etapa atual (0..6 quadros, 7 sem pessoa, 8 sem palavras)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setVivo(true);

    // Fundo de linhas (medidas da ficha); só anima com o hero na tela e a aba visível.
    const el = cv.current!;
    const c = el.getContext("2d")!;
    type P = { x: number; y: number; h: number[]; age: number; vida: number };
    let W = 0,
      H = 0,
      t = 0,
      par = false,
      raf = 0,
      naTela = false;
    const P: P[] = [];
    const nova = (p: P) => Object.assign(p, { x: Math.random() * W, y: Math.random() * H, h: [], age: 0, vida: 500 + Math.random() * 900 });
    const ajusta = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5);
      const r = el.getBoundingClientRect();
      W = r.width;
      H = r.height;
      el.width = W * d;
      el.height = H * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      const qtd = Math.max(34, Math.min(W < 700 ? 40 : 100, Math.round((W * H) / 16000)));
      while (P.length < qtd) P.push(nova({ x: 0, y: 0, h: [], age: 0, vida: 0 }));
      P.length = qtd;
    };
    const ang = (x: number, y: number) =>
      1.5 * (Math.sin(x * 0.0046 + t) + Math.cos(y * 0.0056 - t * 0.8) + Math.sin((x + y) * 0.003 + t * 0.6));
    const quadro = () => {
      c.clearRect(0, 0, W, H);
      t += 0.0016;
      par = !par;
      c.lineWidth = 1.1;
      c.lineCap = "round";
      for (const p of P) {
        const a = ang(p.x, p.y);
        p.x += Math.cos(a) * 0.45;
        p.y += Math.sin(a) * 0.45;
        p.age++;
        if (par) {
          p.h.push(p.x, p.y);
          if (p.h.length > 128) p.h.splice(0, 2);
        }
        if (p.age > p.vida || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) {
          nova(p);
          continue;
        }
        const f = Math.min(1, p.age / 90, (p.vida - p.age) / 90);
        const k = p.h.length / 2;
        if (k < 3) continue;
        for (let s = 0; s < 3; s++) {
          // 3 trechos: cauda fraca, ponta forte
          const de = Math.floor((k * s) / 3);
          const ate = Math.min(k - 1, Math.floor((k * (s + 1)) / 3));
          c.strokeStyle = `rgba(12,152,222,${f * (0.13 + s * 0.13)})`;
          c.beginPath();
          c.moveTo(p.h[de * 2], p.h[de * 2 + 1]);
          for (let j = de + 1; j <= ate; j++) c.lineTo(p.h[j * 2], p.h[j * 2 + 1]);
          c.stroke();
        }
      }
      raf = requestAnimationFrame(quadro);
    };
    const roda = () => {
      cancelAnimationFrame(raf);
      if (naTela && !document.hidden) raf = requestAnimationFrame(quadro);
    };
    ajusta();
    addEventListener("resize", ajusta);
    document.addEventListener("visibilitychange", roda);
    const io = new IntersectionObserver(([e]) => {
      naTela = e.isIntersecting;
      roda();
    });
    io.observe(el);

    // Scroll: progresso do trilho (0..1) vira o quadro atual.
    const tr = trilho.current!;
    let rafS = 0;
    const rola = () => {
      rafS = 0;
      const r = tr.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight || 1)));
      const ph = Math.min(1, p / FR_HERO);
      setQ(Math.min(ETAPAS - 1, Math.floor(ph * ETAPAS)));
      espiral.current = Math.max(0, (p - FR_HERO) / (1 - FR_HERO));
    };
    const pede = () => {
      if (!rafS) rafS = requestAnimationFrame(rola);
    };
    rola();
    addEventListener("scroll", pede, { passive: true });
    addEventListener("resize", pede);

    return () => {
      cancelAnimationFrame(rafAuto.current);
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", ajusta);
      document.removeEventListener("visibilitychange", roda);
      cancelAnimationFrame(rafS);
      removeEventListener("scroll", pede);
      removeEventListener("resize", pede);
    };
  }, []);

  // "Iniciar": toca tudo sozinho rolando a página: as etapas do hero em ritmo fixo (troca seca
  // de quadro, como animação) e depois a espiral, em ritmo constante.
  // Sem movimento: vai direto ao estado final (sem pessoa, sem palavras, cards na grade).
  const inicia = () => {
    if (!vivo) {
      espiral.current = 1;
      return setQ(ETAPAS - 1);
    }
    const tr = trilho.current!;
    const topo = tr.offsetTop;
    const extra = tr.offsetHeight - innerHeight;
    const fimHero = topo + extra * FR_HERO;
    const fim = topo + extra;
    const de = scrollY;
    const durHero = de < fimHero ? Math.max(1, ETAPAS - q) * MS_ETAPA : 0;
    const durEsp = MS_ESPIRAL * Math.min(1, (fim - Math.max(de, fimHero)) / (fim - fimHero || 1));
    const t0 = performance.now();
    const passo = (agora: number) => {
      const t = agora - t0;
      if (t < durHero) scrollTo(0, de + (fimHero - de) * (t / durHero));
      else {
        const u = Math.min(1, (t - durHero) / (durEsp || 1));
        const ini = Math.max(de, fimHero);
        scrollTo(0, ini + (fim - ini) * u); // ritmo constante; a espiral já suaviza por quadro
        if (u >= 1) return;
      }
      rafAuto.current = requestAnimationFrame(passo);
    };
    cancelAnimationFrame(rafAuto.current);
    rafAuto.current = requestAnimationFrame(passo);
  };

  let i = 1; // 0 é o selo
  // O trilho já vem do servidor: a foto nasce no tamanho final, sem pulo ao carregar.
  // Com movimento reduzido o CSS desfaz o trilho e o efeito de scroll nem é ligado.
  return (
    <div ref={trilho} className={h.trilho} style={{ "--n": ETAPAS - 1, "--passo": PASSO + "svh", "--espiral": ESPIRAL + "svh" } as React.CSSProperties}>
    <section
      ref={raiz}
      className={`${h.hb} ${vivo ? h.vivo : ""} ${q >= SAI_FOTO ? h.saiFoto : ""} ${q >= SAI_TEXTO ? h.saiTexto : ""}`}
    >
      <canvas ref={cv} className={h.fx} aria-hidden />
      <div className={h.chao} aria-hidden />
      <EspiralCards alvo={espiral} />
      <div className={`container-accyon ${h.grade}`}>
        <div>
          <span className={h.selo} style={{ "--i": 0 } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M5 12.5l4.2 4.2L19 7" />
            </svg>
            Sites sob medida · Accyon
          </span>
          <h1 className={h.titulo} aria-label="Sua experiência começa aqui">
            {ANTES.map((p) => (
              <span key={p} aria-hidden>
                <span data-p style={{ "--i": i++ } as React.CSSProperties}>
                  {p}
                </span>{" "}
              </span>
            ))}
            <span aria-hidden data-p style={{ "--i": i++ } as React.CSSProperties}>
              <em className={h.tag}>aqui</em>
            </span>
          </h1>
          <button
            type="button"
            onClick={inicia}
            data-cta="experiencia-iniciar"
            className={h.btn}
            style={{ "--i": i++ } as React.CSSProperties}
          >
            Iniciar
          </button>
        </div>
        <figure className={h.foto}>
          <div className={h.quadros}>
            {ARQS.map((k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={k}
                src={`/sites/experiencia/move-${k}.webp`}
                alt={k === 1 ? "Matheus, fundador da Accyon, sentado, chamando com a mão" : ""}
                aria-hidden={k !== 1 || undefined}
                width={768}
                height={1376}
                fetchPriority={k === 1 ? "high" : "auto"}
                data-on={SEQ[Math.min(q, SEQ.length - 1)] === k || undefined}
              />
            ))}
          </div>
        </figure>
      </div>
    </section>
    </div>
  );
}

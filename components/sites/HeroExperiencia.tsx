"use client";

import { useEffect, useRef, useState } from "react";
import h from "./hero-exp.module.css";
import { EspiralCards } from "./EspiralCards";
import { Anotacoes, Cartas, Fim, Frase, Painel } from "./CenasExperiencia";

/* HERO-015 da Biblioteca, em azul Accyon: linhas de fluxo em canvas, chão em grade que avança,
   título palavra a palavra, botão com reflexo e, no lugar da foto, uma sequência no scroll: o hero
   fica preso e cada trecho de rolagem troca um quadro do gesto "vem cá" (fotos x move 1 a 7).
   Depois do último quadro: a pessoa sai, depois as palavras saem, e no mesmo palco seguem as cenas:
   espiral de cards (MOTION-047) > cards saem > anotações à mão (COMP-019) > frase (MOTION-037) >
   vídeo do painel. O botão "Iniciar" toca tudo sozinho, rolando a página. */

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
// Cenas depois do hero, em ordem: [svh de rolagem, ms no "Iniciar"]
const CENAS: [number, number][] = [
  [320, 6500], // 0 espiral de cards até a grade
  [60, 900], // 1 cards saem de cena
  [150, 4300], // 2 anotações à mão (coreografia ~3,4 s + leitura)
  [120, 2600], // 3 frase "Seu painel junto de seu Site."
  [200, 9000], // 4 vídeo do painel (8 s; o "Iniciar" espera o vídeo terminar)
  [640, 10800], // 5 cartas: abertura, pilha se desfaz, anel com as frases, cartas se espalham (HERO-011)
  [70, 800], // 6 tela vazia curta e o botão final "Fechar a experiência" (CTA-005)
];
const HERO = (ETAPAS - 1) * PASSO; // svh das etapas do hero
const TOTAL = HERO + CENAS.reduce((a, [v]) => a + v, 0);
const cl = (v: number) => Math.min(1, Math.max(0, v));
export function HeroExperiencia() {
  const raiz = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const [vivo, setVivo] = useState(false);
  const rafAuto = useRef(0);
  const prog = useRef<number[]>(CENAS.map(() => 0)); // progresso de cada cena (0..1)
  const [anot, setAnot] = useState(false);
  const [painel, setPainel] = useState(false);
  const [carrega, setCarrega] = useState(false);
  const [fim, setFim] = useState(false);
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

    // Estado das cenas a partir do progresso (rolagem ou "Iniciar").
    const aplica = () => {
      const [, , an, fr, pa, ca, fi] = prog.current;
      setFim(fi > 0.2); // antes disso, a tela fica vazia (instante curto)
      setAnot(an > 0.02 && fr < 0.12);
      setCarrega(fr > 0);
      setPainel(pa > 0.15 && ca < 0.03); // sai quando as cartas começam
      // frase: entra na 1ª metade da cena dela (power4.out) e sai no começo da cena do painel
      const fe = 1 - Math.pow(1 - cl(fr / 0.55), 5);
      raiz.current!.style.setProperty("--fe", fe.toFixed(4));
      raiz.current!.style.setProperty("--fs", cl(pa / 0.15).toFixed(4));
    };

    // Scroll: progresso do trilho (0..1) vira o quadro atual e o progresso das cenas.
    const tr = trilho.current!;
    let rafS = 0;
    const rola = () => {
      rafS = 0;
      const r = tr.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight || 1)));
      const y = p * TOTAL; // posição em svh dentro do trilho
      setQ(Math.min(ETAPAS - 1, Math.floor(cl(y / HERO) * ETAPAS)));
      let resto = y - HERO;
      CENAS.forEach(([v], k) => {
        prog.current[k] = cl(resto / v);
        resto -= v;
      });
      aplica();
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

  // "Iniciar": toca tudo sozinho rolando a página, trecho a trecho: as etapas do hero em ritmo
  // fixo (troca seca de quadro, como animação) e cada cena no tempo dela, em ritmo constante.
  // Sem movimento: vai direto ao estado final (vídeo do painel parado no último quadro).
  const inicia = () => {
    if (!vivo) {
      prog.current = CENAS.map(() => 1);
      setQ(ETAPAS - 1);
      setFim(true);
      return;
    }
    const tr = trilho.current!;
    const topo = tr.offsetTop;
    const px = (tr.offsetHeight - innerHeight) / TOTAL; // px por svh do trilho
    // trechos: [fim em px, duração em ms]
    const trechos: [number, number][] = [[topo + HERO * px, Math.max(1, ETAPAS - q) * MS_ETAPA]];
    let acc = HERO;
    for (const [v, ms] of CENAS) trechos.push([topo + (acc += v) * px, ms]);
    let de = scrollY;
    let k = trechos.findIndex(([fim]) => fim > de + 1);
    if (k < 0) return;
    const ini = k === 0 ? topo : trechos[k - 1][0];
    let dur = k === 0 ? trechos[0][1] : trechos[k][1] * ((trechos[k][0] - de) / (trechos[k][0] - ini || 1));
    let t0 = performance.now();
    const passo = (agora: number) => {
      const [fim] = trechos[k];
      const u = Math.min(1, (agora - t0) / (dur || 1));
      scrollTo(0, de + (fim - de) * u);
      if (u >= 1) {
        if (++k >= trechos.length) return;
        de = fim;
        dur = trechos[k][1];
        t0 = agora;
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
    <div ref={trilho} className={h.trilho} style={{ "--total": TOTAL + "svh" } as React.CSSProperties}>
    <section
      ref={raiz}
      className={`${h.hb} ${vivo ? h.vivo : ""} ${q >= SAI_FOTO ? h.saiFoto : ""} ${q >= SAI_TEXTO ? h.saiTexto : ""}`}
    >
      <canvas ref={cv} className={h.fx} aria-hidden />
      <div className={h.chao} aria-hidden />
      <EspiralCards prog={prog} />
      <Anotacoes on={anot} />
      <Frase />
      <Painel on={painel} carrega={carrega} />
      <Cartas prog={prog} indice={5} />
      <Fim on={fim} />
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

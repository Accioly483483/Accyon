"use client";

import { useEffect, useRef, useState } from "react";
import s from "./sites.module.css";
import { MockSite, NICHOS } from "./MockSite";

const reduz = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* HERO-012: celular que troca as telas de exemplo e gira preso à rolagem (≥700px). */
export function HeroCelular() {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % NICHOS.length), 3000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduz()) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      if (window.innerWidth < 700) return void (el.style.transform = "");
      const hero = el.closest("section");
      const h = hero?.offsetHeight || 1;
      const p = Math.min(Math.max(window.scrollY / h, 0), 1);
      el.style.transform = `perspective(1200px) translateY(${-50 * p}px) rotateY(${10 * p}deg) rotate(2.5deg)`;
    };
    const on = () => (raf ||= requestAnimationFrame(tick));
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} style={{ transform: "rotate(2.5deg)" }}>
      <div className={s.cel}>
        <div className={s.tela}>
          {NICHOS.map((n, k) => (
            <div key={n.nicho} className={s.telaItem} data-on={k === i}>
              <MockSite n={n} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* MOTION-016: 3 cards entram de lados diferentes e convergem, juntos, uma vez. */
export function Converge({ children, className, escala }: { children: React.ReactNode; className?: string; escala?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  // escala: abaixo de 1024px a grade mantém a largura de computador e é reduzida (zoom) para caber no espaço.
  useEffect(() => {
    const g = ref.current;
    const pai = g?.parentElement;
    if (!g || !pai || !escala) return;
    const ajusta = () => {
      const cs = getComputedStyle(pai);
      const util = pai.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      g.style.zoom = innerWidth < 1024 ? String(Math.min(1, util / escala)) : "";
    };
    ajusta();
    const ro = new ResizeObserver(ajusta);
    ro.observe(pai);
    return () => ro.disconnect();
  }, [escala]);
  useEffect(() => {
    const g = ref.current;
    if (!g || reduz() || !("IntersectionObserver" in window)) return;
    const cards = [...g.children] as HTMLElement[];
    const de = ["esq", "baixo", "dir"];
    cards.forEach((c, k) => {
      c.dataset.de = de[k % 3];
      c.classList.add(s.vem);
      c.style.setProperty("--d", `${k * 120}ms`);
    });
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        cards.forEach((c) => c.classList.add(s.dentro));
        io.disconnect();
      },
      { threshold: 0.12 },
    );
    io.observe(g);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* MOTION-014: campo de pontos que respira e foge do ponteiro, com mola. Azul Accyon. */
export function CampoPontos() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const cx = cv?.getContext("2d");
    if (!cv || !cx) return;
    const BASE = "110,170,215", LUZ = "12,152,222", PASSO = 26, RAIO = 130;
    const calmo = reduz();
    type P = { x: number; y: number; dx: number; dy: number; vx: number; vy: number };
    let pts: P[] = [], w = 0, h = 0, raf = 0, visivel = false;
    const mouse = { x: -1e4, y: -1e4, ativo: false };

    const montar = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      for (let y = PASSO / 2; y < h; y += PASSO)
        for (let x = PASSO / 2; x < w; x += PASSO) pts.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0 });
    };
    const desenhar = (t: number) => {
      cx.clearRect(0, 0, w, h);
      for (const p of pts) {
        let brilho = 0.22 + 0.1 * Math.sin(0.012 * p.x + 0.0009 * t) * Math.cos(0.015 * p.y - 0.0007 * t);
        let ax = 0, ay = 0;
        if (mouse.ativo) {
          const ex = p.x - mouse.x, ey = p.y - mouse.y, d = Math.hypot(ex, ey);
          if (d < RAIO) {
            const f = 1 - d / RAIO;
            ax = (ex / (d || 1)) * f * 26;
            ay = (ey / (d || 1)) * f * 26;
            brilho += 0.85 * f;
          }
        }
        p.vx = (p.vx + (ax - p.dx) * 0.12) * 0.78; // mola amortecida
        p.vy = (p.vy + (ay - p.dy) * 0.12) * 0.78;
        p.dx += p.vx;
        p.dy += p.vy;
        cx.fillStyle = `rgba(${brilho > 0.4 ? LUZ : BASE},${Math.max(0.04, Math.min(1, brilho))})`;
        cx.beginPath();
        cx.arc(p.x + p.dx, p.y + p.dy, 1.2 + 2.6 * Math.max(0, brilho - 0.22), 0, 7);
        cx.fill();
      }
    };
    const laco = (t: number) => {
      raf = requestAnimationFrame(laco);
      if (visivel) desenhar(t);
    };
    const mover = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      mouse.x = e.clientX - b.left;
      mouse.y = e.clientY - b.top;
      mouse.ativo = mouse.x > -60 && mouse.x < b.width + 60 && mouse.y > -60 && mouse.y < b.height + 60;
    };
    const sair = () => (mouse.ativo = false);

    const ro = new ResizeObserver(() => {
      montar();
      if (calmo) desenhar(0);
    });
    const io = new IntersectionObserver(([e]) => (visivel = e.isIntersecting));
    ro.observe(cv);
    io.observe(cv);
    montar();
    if (calmo) desenhar(0);
    else {
      raf = requestAnimationFrame(laco);
      addEventListener("pointermove", mover, { passive: true });
      document.addEventListener("pointerleave", sair);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener("pointermove", mover);
      document.removeEventListener("pointerleave", sair);
    };
  }, []);

  return (
    <div aria-hidden className={s.campo}>
      <canvas ref={ref} className="block h-full w-full" />
    </div>
  );
}

/* PROVA-010: scanner desce pela foto e a linha do tempo entra, uma vez, ao aparecer. */
export function AutorCard({ foto, children }: { foto: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const card = ref.current;
    if (!card || reduz()) return;
    // A foto nasce escondida e é revelada pela borda de baixo do recorte, junto com a linha.
    const img = card.querySelector<HTMLElement>(`.${s.autorFoto} img`);
    if (img) img.style.clipPath = "inset(0 0 100% 0)";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const tempo = { duration: 1600, easing: "linear" } as const;
        card.querySelector(`.${s.autorScan}`)?.animate(
          [
            { transform: "translateY(0)", opacity: 0.9 },
            { transform: "translateY(100%)", opacity: 0.9, offset: 0.95 },
            { transform: "translateY(100%)", opacity: 0 },
          ],
          tempo,
        );
        img
          ?.animate(
            [
              { clipPath: "inset(0 0 100% 0)" },
              { clipPath: "inset(0 0 0% 0)", offset: 0.95 },
              { clipPath: "inset(0 0 0% 0)" },
            ],
            tempo,
          )
          .finished.then(() => (img.style.clipPath = ""));
      },
      { threshold: 0.2 },
    );
    io.observe(card);
    return () => io.disconnect();
  }, []);
  return (
    <article ref={ref} className={s.autor}>
      <figure className={s.autorFoto}>
        {foto}
        <i className={s.autorScan} aria-hidden />
      </figure>
      <div className={s.autorTexto}>{children}</div>
    </article>
  );
}

/* MOTION-040: 4 ondas senoidais em canvas atrás de uma frase curta. Azul Accyon. */
export function Ondas({ frase }: { frase: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const menos = reduz();
    const ondas = [
      { lw: 3, amp: 150, wl: 200, seg: 20 },
      { lw: 2, amp: 250, wl: 200, seg: 10 },
      { lw: 3, amp: -150, wl: 50, seg: 10 },
      { lw: 1, amp: -100, wl: 100, seg: 20 },
    ];
    let W = 0, H = 0, dpr = 1, t = 0, raf = 0, perto = false, ant = 0;
    let grad: CanvasGradient;
    const mede = () => {
      dpr = devicePixelRatio || 1;
      W = cv.width = innerWidth * dpr;
      H = cv.height = innerHeight * dpr;
      cv.style.width = innerWidth + "px";
      cv.style.height = innerHeight + "px";
      grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "rgba(12,152,222,0)");
      grad.addColorStop(0.5, "rgba(12,152,222,.7)");
      grad.addColorStop(1, "rgba(12,152,222,0)");
    };
    const env = (p: number, a: number) => a * (Math.sin(p * Math.PI * 2 - Math.PI / 2) + 1) * 0.5;
    const desenha = () => {
      ctx.clearRect(0, 0, W, H);
      const y0 = H / 2.8, esq = W * 0.25, larg = W * 0.95;
      ctx.strokeStyle = grad;
      ctx.lineCap = ctx.lineJoin = "round";
      for (const o of ondas) {
        ctx.lineWidth = o.lw * dpr;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.lineTo(esq, y0);
        for (let i = 0; i < larg; i += o.seg) ctx.lineTo(esq + i, y0 + env(i / larg, o.amp) * Math.sin(t * 7 + (i - y0) / o.wl));
        ctx.lineTo(W, y0);
        ctx.stroke();
      }
    };
    // passo pelo tempo real (dt), não por quadro: mesma velocidade em tela de 60 e de 120 Hz
    const quadro = (agora: number) => {
      t -= 0.007 * Math.min((agora - (ant || agora)) / 16.67, 3);
      ant = agora;
      desenha();
      raf = requestAnimationFrame(quadro);
    };
    const liga = () => {
      if (!raf && perto && !document.hidden && !menos) {
        ant = 0;
        raf = requestAnimationFrame(quadro);
      }
    };
    const desliga = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const redim = () => {
      mede();
      desenha();
    };
    const vis = () => (document.hidden ? desliga() : liga());
    mede();
    desenha();
    addEventListener("resize", redim, { passive: true });
    const io = new IntersectionObserver(
      ([e]) => {
        perto = e.isIntersecting;
        if (perto) liga();
        else desliga();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(cv);
    document.addEventListener("visibilitychange", vis);
    return () => {
      desliga();
      io.disconnect();
      removeEventListener("resize", redim);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  return (
    <section className={s.cena}>
      <h2>{frase}</h2>
      <canvas ref={ref} aria-hidden />
    </section>
  );
}

/* MOTION-046 (exato do demo da Biblioteca, em azul): 8 páginas desenhadas passam em 3D
   presas à rolagem, com legenda e pontos. Sem movimento: fileira horizontal (CSS). */
const ICO: Record<string, string> = {
  lista: '<svg viewBox="0 0 100 70" fill="none" stroke="#7cc8f0" stroke-width="4" stroke-linecap="round"><rect x="8" y="6" width="84" height="58" rx="8"/><path d="M22 24h10M40 24h38M22 36h10M40 36h30M22 48h10M40 48h22"/></svg>',
  paleta: '<svg viewBox="0 0 100 70"><circle cx="30" cy="35" r="18" fill="#0c98de"/><circle cx="52" cy="35" r="18" fill="#f2f3f5" opacity=".9"/><circle cx="74" cy="35" r="18" fill="#142230" stroke="#7cc8f0" stroke-width="3"/></svg>',
  grade: '<svg viewBox="0 0 100 70" fill="none" stroke="#7cc8f0" stroke-width="4"><rect x="8" y="6" width="84" height="16" rx="4"/><rect x="8" y="28" width="40" height="36" rx="4"/><rect x="54" y="28" width="38" height="16" rx="4"/><rect x="54" y="48" width="38" height="16" rx="4"/></svg>',
  texto: '<svg viewBox="0 0 100 70" fill="none" stroke="#7cc8f0" stroke-width="5" stroke-linecap="round"><path d="M14 18h72M14 32h60M14 46h68M14 60h36"/></svg>',
  foto: '<svg viewBox="0 0 100 70" fill="none" stroke="#7cc8f0" stroke-width="4" stroke-linejoin="round"><rect x="8" y="6" width="84" height="58" rx="8"/><circle cx="32" cy="26" r="7"/><path d="M8 56l26-20 18 14 14-10 26 18"/></svg>',
  raio: '<svg viewBox="0 0 100 70" fill="#0c98de"><path d="M58 4 28 40h18l-6 26 32-38H54z"/></svg>',
  foguete: '<svg viewBox="0 0 100 70" fill="none" stroke="#7cc8f0" stroke-width="4" stroke-linejoin="round"><path d="M50 6c14 10 18 26 14 42H36C32 32 36 16 50 6z"/><circle cx="50" cy="26" r="6"/><path d="M36 48l-8 12h14M64 48l8 12H58M44 56l6 10 6-10"/></svg>',
  chat: '<svg viewBox="0 0 100 70" fill="none" stroke="#7cc8f0" stroke-width="4" stroke-linejoin="round"><path d="M10 10h56v34H30l-14 12V44h-6z"/><path d="M74 24h16v30h-6v10l-12-10H46v-6" opacity=".7"/></svg>',
};
const PAGS: [string, string, string][] = [
  ["1", "Briefing sem achismo", "lista"],
  ["2", "Paleta e tipografia", "paleta"],
  ["3", "Estrutura da página", "grade"],
  ["4", "Textos que vendem", "texto"],
  ["5", "Fotos e ícones", "foto"],
  ["6", "Velocidade no celular", "raio"],
  ["7", "Publicação", "foguete"],
  ["8", "Primeiros contatos", "chat"],
];

export function Tour3D() {
  const raiz = useRef<HTMLDivElement>(null);
  const [ativo, setAtivo] = useState(-1);
  const n = PAGS.length;

  useEffect(() => {
    const tr = raiz.current;
    if (!tr || reduz()) return;
    const ps = [...tr.querySelectorAll<HTMLElement>("[data-pg]")];
    let pedido = false;
    const pinta = () => {
      pedido = false;
      const r = tr.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom < -50 || r.top > vh + 50) return;
      const tot = r.height - vh;
      const p = (tot > 0 ? Math.min(1, Math.max(0, -r.top / tot)) : 0) * (n - 1);
      const passo = innerWidth < 700 ? 74 : 78;
      ps.forEach((el, i) => {
        const d = i - p, a = Math.abs(d);
        el.style.transform = `translate3d(${(-50 + d * passo).toFixed(1)}%,-50%,${(-a * 240).toFixed(0)}px) rotateY(${(-d * 40).toFixed(1)}deg) scale(${(1 - Math.min(a, 2) * 0.05).toFixed(3)})`;
        el.style.opacity = Math.max(0, 1 - a * 0.5).toFixed(3);
        el.style.zIndex = String(100 - Math.round(a * 10));
      });
      setAtivo(Math.round(p));
    };
    const rolar = () => {
      if (!pedido) {
        pedido = true;
        requestAnimationFrame(pinta);
      }
    };
    addEventListener("scroll", rolar, { passive: true });
    addEventListener("resize", pinta);
    pinta();
    return () => {
      removeEventListener("scroll", rolar);
      removeEventListener("resize", pinta);
    };
  }, [n]);

  return (
    <div ref={raiz} className={s.tr} style={{ "--n": n } as React.CSSProperties}>
      <div className={s.trPalco}>
        {PAGS.map(([num, t, k]) => (
          <figure key={num} data-pg className={s.trP} aria-label={`Etapa ${num}: ${t}`}>
            <div className={s.pg}>
              <div className={s.pgTop}>
                <span className={s.pgN}>{num}</span>
                <span className={s.pgR}>ETAPA {num}</span>
              </div>
              <h3 className={s.pgT}>{t}</h3>
              <div className={s.pgIlu} dangerouslySetInnerHTML={{ __html: ICO[k] }} />
              <div className={s.pgBox}>
                <b>ENTREGA</b>
                <i />
                <i />
                <i />
              </div>
              <div className={s.pgL}>
                <b>VOCÊ VAI PRECISAR DE</b>
                <i />
                <i />
                <i />
              </div>
            </div>
          </figure>
        ))}
        <div className={s.trCap} aria-live="polite">
          {ativo >= 0 && `Etapa ${PAGS[ativo][0]}: ${PAGS[ativo][1].toLowerCase()}`}
        </div>
        <div className={s.trPts} aria-hidden>
          {PAGS.map(([num], k) => (
            <i key={num} data-on={k === ativo} />
          ))}
        </div>
      </div>
    </div>
  );
}
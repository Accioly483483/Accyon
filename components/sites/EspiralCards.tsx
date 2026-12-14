"use client";

import { useEffect, useRef } from "react";
import h from "./hero-exp.module.css";

/* MOTION-047 (Biblioteca), versão CSS 3D da demo: fila de cards corre numa espiral 3D que nasce
   longe, passa perto e sobe; no fim os 6 primeiros pousam numa grade (3x2; 2x3 no retrato) e uma
   linha azul se desenha no meio. Mesma curva, câmera e tempos medidos. O progresso alvo (0..1)
   vem de fora em `prog` (rolagem ou botão "Iniciar"); aqui ele é suavizado por quadro.
   Cards: prints reais de sites feitos pela Accyon (enviados pelo Matheus em 2026-12-14). */

// [arquivo, enquadramento] — os 6 primeiros pousam na grade; o enquadramento guarda o título à vista
const SITES: [string, string][] = [
  ["site-1", "left center"],
  ["site-2", "left center"],
  ["site-3", "left center"],
  ["site-4", "center"],
  ["site-5", "center"],
  ["site-6", "center"],
  ["site-7", "center"],
  ["site-8", "left center"],
];
const N = SITES.length;

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eo = (t: number) => 1 - (1 - t) ** 3;
const r = (x: number, a: number, b: number) => cl((x - a) / (b - a));
type V = number[];

// espiral medida: 161 pontos, Catmull-Rom amostrada densa e reparametrizada por comprimento de arco
const pts: V[] = [];
for (let e = 0; e <= 160; e++) {
  const a = e / 160,
    ang = lerp(-1.5, 2 * Math.PI + 1.35, a),
    co = Math.cos(ang),
    s = 2 * a - 1,
    c = co > 0 ? 7.6 + 16.4 * co ** 0.9 : 7.6 + 2.2 * co,
    v = 0.84 + 0.5 * r(0.14 - a, 0, 0.14) + 0.8 * r(a, 0.84, 1);
  pts.push([v * Math.sin(ang) * c * 0.561, 0.5 * Math.sign(s) * Math.abs(s) ** 1.4 * c * 0.63, -c]);
}
const cr = (p0: V, p1: V, p2: V, p3: V, t: number) =>
  p1.map(
    (_, k) =>
      0.5 *
      (2 * p1[k] +
        (-p0[k] + p2[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t),
  );
const den: V[] = [];
for (let j = 0; j < 160; j++) {
  const P = (k: number) => pts[Math.min(160, Math.max(0, k))];
  for (let s = 0; s < 10; s++) den.push(cr(P(j - 1), P(j), P(j + 1), P(j + 2), s / 10));
}
den.push(pts[160]);
const acc = [0];
for (let j = 1; j < den.length; j++) acc.push(acc[j - 1] + Math.hypot(...den[j].map((v, k) => v - den[j - 1][k])));
const COMP = acc[acc.length - 1];
function naCurva(d: number): [V, V] {
  d = cl(d, 0, COMP);
  let lo = 0,
    hi = acc.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (acc[m] <= d) lo = m;
    else hi = m;
  }
  const t = (d - acc[lo]) / (acc[hi] - acc[lo] || 1),
    p = den[lo].map((v, k) => v + (den[hi][k] - v) * t),
    g = den[hi].map((v, k) => v - den[lo][k]),
    gl = Math.hypot(...g) || 1;
  return [p, g.map((v) => v / gl)];
}

// prog.current[0] = espiral (0..1); prog.current[1] = saída dos cards de cena (0..1)
export function EspiralCards({ prog }: { prog: React.MutableRefObject<number[]> }) {
  const palco = useRef<HTMLDivElement>(null);
  const cena = useRef<HTMLDivElement>(null);
  const mundo = useRef<HTMLDivElement>(null);
  const risco = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = [...mundo.current!.children] as HTMLElement[];
    const K = 200; // px por unidade do mundo; o card (2,1 x 1,32) é desenhado a 420 x 264 px para a grade sair nítida
    let W = 1,
      H = 1,
      F = 1,
      A = 0.3153,
      Pc = 3,
      Uc = 2,
      C = 1;
    const medeTela = () => {
      W = palco.current!.clientWidth;
      H = palco.current!.clientHeight;
      const w = W / H;
      const fov = w < 16 / 9 ? 2 * Math.atan((w < 0.9 ? 0.34 : 0.561) / w) : (35 * Math.PI) / 180;
      A = Math.tan(fov / 2);
      F = H / 2 / A;
      Pc = w < 0.9 ? 2 : 3;
      Uc = w < 0.9 ? 3 : 2;
      C = w < 0.9 ? 1.7 : 1;
      cena.current!.style.perspective = F + "px";
    };
    // mundo (y para cima, câmera olhando -z) -> CSS (y para baixo); perspectiva CSS = distância focal F
    const css = (v: V) => [v[0], -v[1], v[2]];
    const cruz = (a: V, b: V) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const mat = (x: V, y: V, z: V, p: V) =>
      `matrix3d(${x[0]},${x[1]},${x[2]},0,${y[0]},${y[1]},${y[2]},0,${z[0]},${z[1]},${z[2]},0,${K * p[0]},${-K * p[1]},${F + K * p[2]},1)`;
    const naFita = (el: HTMLElement, d: number) => {
      const [p, T] = naCurva(d);
      p[1] *= C;
      const dt = T[1],
        I = [-T[0] * dt, 1 - T[1] * dt, -T[2] * dt],
        il = Math.hypot(...I) || 1;
      I.forEach((v, k) => (I[k] = v / il)); // "cima" perpendicular à tangente
      let x = css(T);
      const y = css(I.map((v) => -v));
      let z = cruz(x, y);
      if (z[0] * -p[0] + z[1] * p[1] + z[2] * -p[2] < 0) {
        // verso: espelha para ficar legível
        x = x.map((v) => -v);
        z = z.map((v) => -v);
      }
      el.style.transform = mat(x, y, z, p);
    };
    const naGrade = (i: number, el: HTMLElement, t: number) => {
      const vh = 16 * A,
        vw = (vh * W) / H,
        o = vw * (Pc === 3 ? 0.74 : 0.88),
        g = 0.017 * o,
        l = (o - g * (Pc - 1)) / Pc,
        s = l / (2.1 / 1.32),
        tot = s * Uc + 1.6 * g * (Uc - 1),
        c = i % Pc,
        lin = Math.floor(i / Pc),
        x0 = -o / 2 + l / 2 + c * (l + g),
        y0 = tot / 2 - s / 2 - lin * (s + 1.6 * g),
        u = (c - (Pc - 1) / 2) * 1.2,
        hd = lin < Uc / 2 ? 1 : -1,
        fx = u * vw * 0.62 * (1 - t),
        fy = hd * vh * (c === 1 ? 0.95 : 0.34) * (1 - t),
        rot = (1 - t) * 0.22 * (c - 1 || 0.5) * hd,
        sc = l / 2.1,
        co = Math.cos(rot),
        si = Math.sin(rot);
      el.style.transform = mat([co * sc, -si * sc, 0], [si * sc, co * sc, 0], [0, 0, 1], [x0 + fx, y0 + fy, -8]);
    };

    let L = parado ? prog.current[0] : 0,
      S = 0,
      pintadoS = -1,
      pintado = -1,
      raf = 0,
      ant = performance.now();
    const pinta = () => {
      const sr = r(L, 0.72, 0.86);
      risco.current!.style.transform = `scaleX(${Pc === 3 ? sr * sr * (3 - 2 * sr) : 0})`;
      const tot = COMP + 2.13 * N,
        c = lerp(0, tot, r(L, 0.02, 0.63)),
        fim = COMP - 2.1;
      cards.forEach((el, i) => {
        const d = c - 2.13 * i;
        let vis = false;
        if (d < fim) {
          vis = d > 2.1;
          if (vis) naFita(el, d);
        } else if (i < Pc * Uc) {
          const t0 = lerp(0.02, 0.63, (fim + 2.13 * i) / tot),
            t = eo(r(L, t0, t0 + 0.13));
          vis = t > 0.001;
          if (vis) naGrade(i, el, t);
        }
        el.style.visibility = vis ? "visible" : "hidden";
      });
      pintado = L;
    };
    const quadro = (t: number) => {
      const dt = Math.min(t - ant, 100);
      ant = t;
      const E = prog.current[0];
      const Sa = prog.current[1];
      S = parado ? Sa : S + (Sa - S) * (1 - Math.pow(0.88, dt / 16.67));
      if (Math.abs(Sa - S) < 5e-4) S = Sa;
      if (S !== pintadoS) {
        // cards saem de cena: recuam, sobem um pouco e somem
        const e = S * S * (3 - 2 * S);
        palco.current!.style.opacity = String(1 - e);
        palco.current!.style.transform = `translateY(${-6 * e}%) scale(${1 - 0.25 * e})`;
        pintadoS = S;
      }
      L = parado ? E : L + (E - L) * (1 - Math.pow(0.91, dt / 16.67));
      if (Math.abs(E - L) < 5e-5) L = E;
      if (L !== pintado) pinta(); // parado no lugar: não mexe no DOM
      raf = requestAnimationFrame(quadro);
    };
    const ro = new ResizeObserver(() => {
      medeTela();
      pinta();
    });
    ro.observe(palco.current!);
    medeTela();
    pinta();
    raf = requestAnimationFrame(quadro);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [prog]);

  return (
    <div ref={palco} className={h.esp} aria-hidden>
      <div ref={risco} className={h.espRisco} />
      <div ref={cena} className={h.espCena}>
        <div ref={mundo} className={h.espMundo}>
          {SITES.map(([arq, pos]) => (
            <div key={arq} className={h.espCard}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/sites/experiencia/sites/${arq}.webp`} alt="" style={{ objectPosition: pos }} loading="eager" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

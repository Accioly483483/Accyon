"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import h from "./hero-exp.module.css";

/* HERO-015 da Biblioteca, em azul Accyon: linhas de fluxo em canvas, chão em grade que avança,
   título palavra a palavra, número na etiqueta que sobe de 0, 3 garantias, botão com reflexo
   e foto com máscara elíptica que flutua e inclina com o mouse. Textos são dados reais da LP. */

const ANTES = ["Seu", "site", "no", "ar", "em"];
const DIAS = 7; // prazo real (a partir do briefing respondido)

const GARANTIAS = ["Preço fixo", "2 rodadas de ajuste", "Hospedagem inclusa"];

export function HeroExperiencia() {
  const raiz = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const foto = useRef<HTMLElement>(null);
  const [vivo, setVivo] = useState(false);
  const [n, setN] = useState(DIAS); // sem JS / sem movimento: valor final já no texto

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setVivo(true);

    // Número na etiqueta: 0 → 7 em 1500 ms, easeOutCubic, 650 ms depois de entrar (MOTION-013).
    setN(0);
    let rafN = 0;
    const tN = setTimeout(() => {
      const t0 = performance.now();
      const conta = (agora: number) => {
        const t = Math.min(1, (agora - t0) / 1500);
        setN(Math.round(DIAS * (1 - Math.pow(1 - t, 3))));
        if (t < 1) rafN = requestAnimationFrame(conta);
      };
      rafN = requestAnimationFrame(conta);
    }, 650);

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

    // Foto inclina com o mouse (só ponteiro fino).
    const f = foto.current!;
    const img = f.querySelector("img")!;
    const move = (e: PointerEvent) => {
      const r = f.getBoundingClientRect();
      img.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 7 + "deg");
      img.style.setProperty("--rx", -((e.clientY - r.top) / r.height - 0.5) * 5 + "deg");
    };
    const sai = () => {
      img.style.setProperty("--ry", "0deg");
      img.style.setProperty("--rx", "0deg");
    };
    const fino = matchMedia("(pointer: fine)").matches;
    if (fino) {
      f.addEventListener("pointermove", move);
      f.addEventListener("pointerleave", sai);
    }

    return () => {
      clearTimeout(tN);
      cancelAnimationFrame(rafN);
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", ajusta);
      document.removeEventListener("visibilitychange", roda);
      if (fino) {
        f.removeEventListener("pointermove", move);
        f.removeEventListener("pointerleave", sai);
      }
    };
  }, []);

  let i = 0;
  return (
    <section ref={raiz} className={`${h.hb} ${vivo ? h.vivo : ""}`}>
      <canvas ref={cv} className={h.fx} aria-hidden />
      <div className={h.chao} aria-hidden />
      <div className={`container-accyon ${h.grade}`}>
        <div>
          <span className={h.selo}>Sites sob medida · Accyon</span>
          <h1 className={h.titulo} aria-label={`Seu site no ar em ${DIAS} dias`}>
            {ANTES.map((p) => (
              <span key={p} aria-hidden>
                <span data-p style={{ "--i": i++ } as React.CSSProperties}>
                  {p}
                </span>{" "}
              </span>
            ))}
            <span aria-hidden data-p style={{ "--i": i++ } as React.CSSProperties}>
              <em className={h.tag}>{n} dias</em>
            </span>
          </h1>
          <ul className={h.garantias}>
            {GARANTIAS.map((g) => (
              <li key={g}>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M5 12.5l4.2 4.2L19 7" />
                </svg>
                {g}
              </li>
            ))}
          </ul>
          <button type="button" data-abre="form" data-cta="experiencia-hero" className={h.btn}>
            Quero começar o meu site
          </button>
        </div>
        <figure ref={foto} className={h.foto}>
          <i className={h.halo} aria-hidden />
          <Image src="/sites/matheus.jpg" alt="Matheus, fundador da Accyon" width={1024} height={1024} priority sizes="(max-width: 899px) 92vw, 520px" />
        </figure>
      </div>
    </section>
  );
}

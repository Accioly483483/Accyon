"use client";

import { useEffect, useState } from "react";
import m from "./sites.module.css";

/* Botão fixo no celular: aparece quando o CTA da dobra sai da tela e some
   quando o formulário está visível. */
export function BarraFixa() {
  const [dobraFora, setDobraFora] = useState(false);
  const [formVisivel, setFormVisivel] = useState(false);

  useEffect(() => {
    const dobra = document.getElementById("cta-dobra");
    const form = document.getElementById("formulario");
    if (!dobra || !form) return;
    const io1 = new IntersectionObserver(([e]) => setDobraFora(!e.isIntersecting && e.boundingClientRect.top < 0));
    const io2 = new IntersectionObserver(([e]) => setFormVisivel(e.isIntersecting));
    io1.observe(dobra);
    io2.observe(form);
    return () => {
      io1.disconnect();
      io2.disconnect();
    };
  }, []);

  const mostrar = dobraFora && !formVisivel;

  return (
    <div
      aria-hidden={!mostrar}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 p-3 backdrop-blur transition-transform duration-300 ease-out md:hidden"
      style={{
        transform: mostrar ? "none" : "translateY(calc(100% + 32px))",
        paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))",
      }}
    >
      <a
        href="#formulario"
        data-cta="fixo"
        tabIndex={mostrar ? 0 : -1}
        className={`${m.brilho} w-full`}
      >
        Quero conversar sobre meu site
      </a>
    </div>
  );
}

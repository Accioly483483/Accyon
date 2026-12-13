"use client";

import { useEffect, useState } from "react";
import m from "./sites.module.css";

/* Botão fixo no celular: aparece quando o CTA da dobra sai da tela e fica até o fim
   (o formulário é pop-up, então não há seção final com outro botão). */
export function BarraFixa() {
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
    const dobra = document.getElementById("cta-dobra");
    if (!dobra) return;
    const io = new IntersectionObserver(([e]) => setMostrar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(dobra);
    return () => io.disconnect();
  }, []);

  return (
    <div
      aria-hidden={!mostrar}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 p-3 backdrop-blur transition-transform duration-300 ease-out md:hidden"
      style={{
        transform: mostrar ? "none" : "translateY(calc(100% + 32px))",
        paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))",
      }}
    >
      <button type="button" data-abre="form" data-cta="fixo" tabIndex={mostrar ? 0 : -1} className={`${m.brilho} w-full`}>
        Quero conversar sobre meu site
      </button>
    </div>
  );
}

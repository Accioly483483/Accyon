"use client";

import { useEffect, useState } from "react";
import m from "./sites.module.css";

/* Botão fixo no celular: só aparece depois que o botão "Perguntas frequentes" passa da metade
   da tela e fica até o fim (pedido do Matheus, 2026-12-14). Abre o formulário, que tem a
   escolha do pacote. */
export function BarraFixa() {
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
    const faq = document.getElementById("cta-faq");
    if (!faq) return;
    // a página acaba antes de o botão sair por cima da tela: "passou" = subiu acima da metade da tela
    const io = new IntersectionObserver(([e]) => setMostrar(e.isIntersecting || e.boundingClientRect.top < 0), {
      rootMargin: "0px 0px -50% 0px",
    });
    io.observe(faq);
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
        Escolher pacote
      </button>
    </div>
  );
}

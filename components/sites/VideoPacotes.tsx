"use client";

import { useState } from "react";

/* Vídeo do Matheus explicando os 3 pacotes. No fim ele diz "clica no botão que acabou de aparecer
   aqui embaixo": o botão surge aos 60 s (ou ao terminar) e abre o formulário. */
const APARECE_EM = 60;

export function VideoPacotes({ botaoClassName }: { botaoClassName: string }) {
  const [botao, setBotao] = useState(false);

  return (
    <div className="mx-auto flex max-w-[380px] flex-col items-center">
      <video
        controls
        playsInline
        preload="none"
        poster="/sites/video-pacotes.jpg"
        width={720}
        height={1278}
        onTimeUpdate={(e) => {
          if (!botao && e.currentTarget.currentTime >= APARECE_EM) setBotao(true);
        }}
        onEnded={() => setBotao(true)}
        className="block aspect-[720/1278] h-auto w-full rounded-2xl border border-line-2 bg-black shadow-[0_0_60px_rgba(12,152,222,.18)]"
      >
        <source src="/sites/video-pacotes.mp4" type="video/mp4" />
      </video>
      <div
        className={`mt-6 transition-all duration-700 ${botao ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
        aria-hidden={!botao}
      >
        <button type="button" data-abre="form" data-cta="video" tabIndex={botao ? undefined : -1} className={botaoClassName}>
          Quero conversar sobre meu site
        </button>
      </div>
    </div>
  );
}

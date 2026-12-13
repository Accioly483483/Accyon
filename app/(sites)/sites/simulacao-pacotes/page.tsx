import type { Metadata } from "next";

/* Simulação local: os dois formatos de celular lado a lado, em quadros de 390x844 (iPhone comum; +10px de moldura de cada lado). */
export const metadata: Metadata = { title: { absolute: "Simulação · pacotes no celular" }, robots: { index: false, follow: false } };

const MODOS = [
  ["reduzido", "A · Atual: os 3 reduzidos lado a lado"],
  ["deslizar", "B · Alternativa: deslizar com o dedo"],
];

export default function Simulacao() {
  return (
    <div className="flex flex-wrap justify-center gap-10 px-5 py-10">
      {MODOS.map(([modo, rotulo]) => (
        <figure key={modo} className="flex flex-col items-center gap-4">
          <figcaption className="text-corpo font-medium text-ink">{rotulo}</figcaption>
          <iframe
            src={`/sites/simulacao-pacotes/quadro?modo=${modo}`}
            title={rotulo}
            width={410}
            height={864}
            className="rounded-[36px] border-[10px] border-[#1c2228] bg-bg"
          />
        </figure>
      ))}
    </div>
  );
}

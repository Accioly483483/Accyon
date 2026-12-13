import type { Metadata } from "next";
import { Section } from "@/components/Section";
import { Converge } from "@/components/sites/Motion";
import { PACOTES, CartaoPacote } from "@/components/sites/pacotes";
import m from "@/components/sites/sites.module.css";

/* Simulação local (não vai para o menu nem para a LP): a seção de pacotes em dois formatos de celular. */
export const metadata: Metadata = { title: { absolute: "Simulação · pacotes" }, robots: { index: false, follow: false } };

export default async function Quadro({ searchParams }: { searchParams: Promise<{ modo?: string }> }) {
  const { modo } = await searchParams;
  const deslizar = modo === "deslizar";
  return (
    <Section className="overflow-x-clip" title="Escolha o seu pacote" intro="Três pacotes, todos com preço fixo e entrega em 7 dias.">
      {deslizar ? (
        <>
          <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none]">
            {PACOTES.map((p) => (
              <CartaoPacote key={p[3]} p={p} className="w-[82%] flex-none snap-start" />
            ))}
          </div>
          <p className="mono mt-3 text-center text-eyebrow uppercase text-ink-2">Deslize para ver os 3 pacotes →</p>
        </>
      ) : (
        <Converge escala={960} className={m.pacGrade}>
          {PACOTES.map((p) => (
            <CartaoPacote key={p[3]} p={p} />
          ))}
        </Converge>
      )}
    </Section>
  );
}

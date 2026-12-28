import { EspecialistaButton } from "@/components/EspecialistaButton";
import { HeroIris } from "@/components/HeroIris";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { InfraDiagram } from "@/components/InfraDiagram";
import { EspecialidadesModal } from "@/components/EspecialidadesModal";
import { CartasEspecialidades } from "@/components/CartasEspecialidades";
import { JsonLd } from "@/components/JsonLd";
import type { Metadata } from "next";
import { graph, webPageNode } from "@/lib/schema";
import { PROCESSO } from "@/content/home";
import { QuemSomos } from "@/components/QuemSomos";

/* Copy: "Copy - site - Accyon.docx" (blueprint da Home). Tom pela lista
   permitido/proibido do Brand Book. Sem travessão, aspas curvas. */

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Accyon, infraestrutura para operações que precisam avançar",
    description:
      "A Accyon estrutura operações comerciais e empresariais conectando processos, pessoas e tecnologia. Menos trabalho manual, mais clareza, velocidade e vendas.",
    url: "/",
  },
};

export default function Home() {
  return (
    <>
      <JsonLd
        data={graph([
          webPageNode(
            "/",
            "Accyon, infraestrutura para operações que precisam avançar",
            "A Accyon estrutura operações comerciais e empresariais conectando processos, pessoas e tecnologia.",
          ),
        ])}
      />
      <HeroIris />
      <OrdemEscondida />
      <CartasEspecialidades />
      <Infraestrutura />
      <Frentes />
      <CtaEForm />
      <QuemSomos />
    </>
  );
}

/* ===================== ORDEM ESCONDIDA (§09) ====================== */
function OrdemEscondida() {
  return (
    <Section
      title={
        <>
          Sua vitrine começa <span className="text-sinal">aqui</span>.
        </>
      }
      intro="Posicionamento e clareza de forma estratégica."
      surface
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <p className="text-corpo text-ink-2">Clique aqui e confira nossas</p>
        <EspecialidadesModal />
      </div>
    </Section>
  );
}

/* ==================== INFRAESTRUTURA (§10) ====================== */
function Infraestrutura() {
  return (
    <Section
      id="infraestrutura"
      eyebrow="Infraestrutura"
      title={
        <>
          A <span className="text-sinal">infraestrutura</span> que sua
          marca precisa.
        </>
      }
      surface
      compact
    >
      <InfraDiagram />
      <p className="mt-6 max-w-measure text-corpo text-ink-2">
        A tecnologia varia. O objetivo não. Construir uma operação mais clara,
        conectada e capaz de avançar.
      </p>
    </Section>
  );
}

/* ===================== COMO FUNCIONA (processo) ===================== */

function Frentes() {
  return (
    <Section
      id="como-funciona"
      title="Nosso processo:"
    >
      <Reveal as="ol" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {PROCESSO.map((p, i) => (
          <li
            key={p.nome}
            className="group border border-line bg-surface p-6 transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1 hover:border-sinal hover:shadow-[0_0_0_1px_var(--sinal),0_12px_40px_-12px_color-mix(in_srgb,var(--sinal)_45%,transparent)]"
          >
            <span className="mono inline-block border-b border-line-2 pb-2 pr-10 text-[2.25rem] font-semibold leading-none text-sinal transition-[border-color,padding] duration-300 ease-out group-hover:border-sinal group-hover:pr-16">
              {String(i + 1).padStart(2, "0")}.
            </span>
            <p className="mt-6 text-[1.125rem] font-medium leading-snug text-ink transition-colors duration-300 group-hover:text-sinal">
              {p.nome}
            </p>
            <p className="mt-3 text-corpo text-ink-2">{p.texto}</p>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}

/* =================== CTA (§16) + FORM (§17) =================== */
function CtaEForm() {
  return (
    <Section
      id="formulario"
      surface
      compact
    >
      <div className="border border-line p-6 md:p-8">
        <h2 className="max-w-measure text-titulo font-medium text-ink">
          Faça agora o seu <span className="text-sinal">trabalho fluir</span> e suas{" "}
          <span className="text-sinal">vendas aumentarem</span>.
        </h2>
        <p className="mb-7 mt-3 max-w-measure text-corpo text-ink-2">
          Se torne o especialista da sua rede.
        </p>
        <EspecialistaButton arrow className="font-semibold" />
        <p className="mono mt-6 text-legenda text-ink-2">
          Projeto sob medida · A depender das suas particularidades
        </p>
      </div>
    </Section>
  );
}

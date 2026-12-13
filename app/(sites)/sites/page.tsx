import type { Metadata } from "next";
import Image from "next/image";
import { Section } from "@/components/Section";
import { Container } from "@/components/Container";
import { Eyebrow } from "@/components/Eyebrow";
import { Reveal } from "@/components/Reveal";
import { SitesLeadForm } from "@/components/sites/SitesLeadForm";
import { BarraFixa } from "@/components/sites/BarraFixa";
import { Popup } from "@/components/sites/Popup";
import { Depoimentos, type Print } from "@/components/sites/Depoimentos";
import { HeroCelular, Converge, Tour3D, CampoPontos, AutorCard, Ondas } from "@/components/sites/Motion";
import m from "@/components/sites/sites.module.css";

/* LP de criação de sites. Copy: ../Estruturação/copy LP sites/copy-lp-sites-accyon.md
   Regra: a página não menciona IA na criação do site nem das imagens.
   Todo botão de conversão abre o pop-up do formulário ([data-abre="form"]). */

export const metadata: Metadata = {
  title: { absolute: "Criação de Sites Sob Medida com Preço Fixo | Accyon" },
  description:
    "Site sob medida, pensado para o seu negócio aparecer no Google e em respostas de IAs e receber contatos no WhatsApp. Preço fixo e prazo definido.",
  robots: { index: false, follow: false }, // noindex até o lançamento
};

const CTA = m.brilho;

const FAIXA_A = ["Entregue em curto prazo", "Preço fixo", "Feito sob medida", "Pronto para o Google"];
const FAIXA_B = ["2 rodadas de ajuste", "Hospedagem inclusa", "Alterações sem cobrança", "Escolha a forma de pagamento"];

/* COMP-017: o que se monta no quadro de cada cartão */
const MONTA: Record<string, string[]> = {
  site: ["Site sob medida", "SEO e GEO", "WhatsApp direto"],
  painel: ["Tudo do Pacote 1", "Painel de contatos", "Cada pedido registrado"],
  ensaio: ["Site + painel", "Ensaio fotográfico", "10 imagens para as redes"],
};

/* PROVA-004: só prints reais, com autorização. Sem src, a caixa mostra [PENDENTE]. */
const PRINTS: Print[] = Array.from({ length: 6 }, () => ({ legenda: "[PENDENTE: nome · cidade · mês]" }));

const PACOTES: [string, string, string, string][] = [
  ["Pacote 1", "Site", "Pensado sob medida, com tudo o que você deseja apresentar: seções, copies, imagens, movimento, SEO e GEO, chamadas para ação direto para o WhatsApp.", "site"],
  ["Pacote 2", "Site + painel de contatos", "Pacote 1 + painel só seu onde acompanha cada contato registrado pelo site: nome, telefone e o que a pessoa pediu. Registros em sistema além das conversas do WhatsApp.", "painel"],
  ["Pacote 3", "Site + painel de contatos + imagens exclusivas", "Pacote 1 e 2 + ensaio fotográfico seu com 10 imagens geradas para as suas redes sociais.", "ensaio"],
];

const INCLUSO = [
  "Site criado do zero, sem modelo pronto",
  "Pensado para celular e computador",
  "Textos escritos por mim, a partir do briefing",
  "Preparação para o Google (SEO) e para as IAs (GEO)",
  "2 rodadas de ajuste antes de o site ir ao ar",
  "Publicação no seu endereço próprio (o domínio, como seunegocio.com.br)",
  "Hospedagem (o serviço que mantém o site no ar) por minha conta, sem custo para você",
  "Alterações depois do site no ar, sem cobrança",
];

const PORQUE = [
  "Visibilidade real para o seu negócio",
  "Autoridade para você e sua marca",
  "Credibilidade e profissionalismo",
  "Seus visitantes têm clareza sobre seus serviços",
  "Seja encontrado no Google",
  "Mostre melhor quem você é",
  "Sua vitrine personalizada na tela do celular",
  "Elo entre seu Instagram e WhatsApp",
];

const SOLUCOES: [string, string][] = [
  ["Não tem site?", "Você passa a ter um endereço seu, para colocar no cartão, na bio do Instagram e na assinatura do e-mail."],
  ["Tem um site que não passa confiança?", "O novo é feito para abrir bem no celular e mostrar seus dados atualizados."],
  ["Depende do Instagram?", "O site vira o destino do link da bio e de quem te procura no Google. O Instagram continua, só que deixa de ser a única porta."],
  ["Não aparece no Google?", "O site é construído com o que o Google precisa para entender o que você faz e onde você atende."],
  ["Falta uma vitrine?", "Cada serviço ganha seu espaço, com explicação, fotos e o caminho para pedir."],
  ["Não tem onde se apresentar?", "Quando pedirem \"me manda o site\", você manda um link que fala por você."],
];

const MUDANCAS: [string, string][] = [
  ["Você sabe quando o site fica pronto.", "São 7 dias. Dá para planejar o lançamento, avisar seus clientes e parar de adiar."],
  ["Você sabe o que acontece em cada etapa.", "Do primeiro questionário até o site no ar, cada passo tem começo e fim. Você não fica sem notícias perguntando \"e aí, como está?\"."],
  ["Quem visita sabe o que fazer.", "O site é organizado para levar o visitante até o contato. O botão do WhatsApp fica sempre à vista. E o texto responde as dúvidas que costumam travar a decisão."],
  ["Seu negócio pode ser encontrado no Google e nas IAs (ferramentas de inteligência artificial, como o ChatGPT).", "O site já nasce preparado para aparecer em buscas e em respostas do ChatGPT, do Gemini e do Claude."],
  ["Os detalhes são revisados antes de você ver.", "Telefone, endereço, links, botões, a leitura no celular. Eu confiro tudo isso para você não descobrir um erro pelo cliente."],
  ["Cada site parte do seu nicho e do seu cliente.", "Não uso modelo pronto com seu logo trocado. Uma clínica precisa passar segurança. Uma pizzaria precisa abrir o apetite e mostrar o cardápio."],
];

const FAQ: [string, string][] = [
  ["Quanto custa?", "Depende do pacote que você escolher. Eu passo o valor na primeira conversa, depois de entender o seu negócio. O preço é fixo: o que for combinado é o que você paga, à vista ou parcelado em até 3x."],
  ["Quanto tempo leva?", "7 dias, contando a partir do briefing respondido."],
  ["O que é o painel de contatos?", "É uma página só sua, com login, onde aparece cada pessoa que preencheu o formulário do site. Você vê quem chamou, quando e o que pediu, tudo num lugar só."],
  ["Já tenho Instagram. Preciso mesmo de um site?", "O Instagram é ótimo para conversar com quem já te segue. O site cuida de quem ainda não te conhece e procura no Google. Os dois trabalham juntos: o site vira o link da sua bio."],
  ["Meu negócio é pequeno. Site não é coisa de empresa grande?", "Quanto menor o negócio, mais a primeira impressão conta. O cliente novo costuma pesquisar antes de chamar. Um site organizado mostra que você leva seu trabalho a sério, seja manicure, consultório ou oficina."],
  ["Quem escreve os textos do site?", "Eu escrevo, a partir das suas respostas no briefing. Você lê tudo e pede ajustes antes de o site ir ao ar."],
  ["E o domínio e a hospedagem?", "Domínio é o endereço do site, como seunegocio.com.br. Você contrata, e ele fica no seu nome. Hospedagem é o serviço que mantém o site no ar. Essa fica por minha conta, sem custo para você."],
  ["Se eu precisar mudar algo depois que o site estiver no ar?", "É só me pedir. Alterações depois da entrega não têm cobrança."],
  ["Você garante que vou aparecer em primeiro lugar no Google?", "Não, e desconfie de quem garante. Ninguém controla o Google. O que eu garanto é que o site vai ser construído do jeito que o Google e as IAs conseguem ler e entender."],
];

export default function SitesPage() {
  return (
    <>
      {/* 1. Topo (HERO-012: celular com telas de exemplo + auroras azuis) */}
      <section className={`${m.hero} pb-24 pt-12 md:pb-32 md:pt-20`}>
        <Container className="grid items-center gap-12 lg:grid-cols-[1.25fr_.75fr] lg:gap-14">
          <div className="max-w-[46rem]">
            <Eyebrow>Criação de sites sob medida</Eyebrow>
            <h1 className="mt-5 text-[clamp(2rem,6vw,3.75rem)] font-medium leading-[1.05] tracking-[-0.03em] text-ink">
              Quando alguém procura o que você faz no Google, encontra você ou outra pessoa?
            </h1>
            <p className="mt-6 max-w-measure text-corpo text-ink-2">
              Sites sob medida para negócios de qualquer tamanho. Pensado para aparecer no Google, na sua Bio do Instagram e
              levar quem visita até o seu WhatsApp.
            </p>
            <div id="cta-dobra" className="mt-8">
              <button type="button" data-abre="form" data-cta="dobra" className={`${CTA} w-full sm:w-auto`}>
                Quero conversar sobre meu site
              </button>
              <p className="mt-3 text-legenda text-ink-2">
                Leva menos de 20 segundos. Depois, a conversa continua comigo no WhatsApp.
              </p>
            </div>
          </div>
          <div className="mx-auto w-[220px] lg:w-full">
            <HeroCelular />
            <div className="mono mt-6 text-center text-eyebrow uppercase text-ink-2">Exemplos ilustrativos · nomes fictícios</div>
          </div>
        </Container>
      </section>

      {/* MOTION-045: faixas cruzadas com o que está incluído */}
      <div className={m.fx} aria-hidden>
        {[FAIXA_A, FAIXA_B].map((itens, k) => (
          <div key={k} className={`${m.fxF} ${k ? m.fxB : m.fxA}`}>
            <div className={m.fxT}>
              {[0, 1].map((g) => (
                <div key={g} className={m.fxG}>
                  {[...itens, ...itens].map((t, j) => (
                    <span key={j} className="contents">
                      <span>{t}</span>
                      <i>✕</i>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Pacotes (MOTION-016: cards convergem) + "mais detalhes" em pop-up */}
      <Section className="overflow-x-clip" title="Escolha o seu pacote" intro="Três pacotes, todos com preço fixo e entrega em 7 dias.">
        <Converge className="grid gap-4 lg:grid-cols-3">
          {PACOTES.map(([n, t, d, chave]) => (
            <div key={n} className="flex flex-col overflow-hidden border border-line-2 bg-surface p-6">
              <span className="mono text-eyebrow uppercase text-sinal">{n}</span>
              <h3 className="mt-3 text-subtitulo text-ink">{t}</h3>
              <p className="mt-4 text-corpo text-ink-2">{d}</p>
              <div className="mt-auto pt-6">
                <button type="button" data-abre="form" data-pacote={chave} data-cta={`pacote-${chave}`} className={`${CTA} w-full`}>
                  Quero este pacote
                </button>
              </div>
              <div className={`${m.monta} -mx-6 -mb-6 mt-6`} aria-hidden>
                <div className={m.montaLista}>
                  {MONTA[chave].map((it) => (
                    <span key={it} className={m.check}>
                      <b>✓</b>&nbsp; {it}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </Converge>
        <div className="mt-8 text-center">
          <button type="button" data-abre="detalhes" data-cta="mais-detalhes" className={CTA}>
            Mais detalhes
          </button>
        </div>
      </Section>

      {/* MOTION-046: tour 3D das etapas */}
      <section aria-label="Etapas de criação do site" className={m.secAlt}>
        <div className={`${m.cab} container-accyon`}>
          <h2 className="text-titulo font-medium text-ink">Como o seu site é construído</h2>
        </div>
        <Tour3D />
      </section>

      {/* MOTION-040: respiro com ondas atrás da frase */}
      <Ondas frase="Seu negócio em uma vitrine, onde pode ser visto mais fácil." />

      {/* Quem faz (PROVA-010: scanner na foto; linha do tempo no lugar do gráfico, sem número comprovável ainda) */}
      <Section eyebrow="Quem vai fazer o seu site" title="Oi, eu sou Matheus, fundador da Accyon.">
        <AutorCard
          foto={
            <Image
              src="/sites/matheus.jpg"
              alt="Matheus, fundador da Accyon"
              width={1024}
              height={1024}
              sizes="(max-width: 768px) 90vw, 340px"
            />
          }
        >
          <div className="space-y-4 text-corpo text-ink-2">
            <p>
              Trabalhei 5 anos como gestor de automações e analista de dados. Comecei a criar sites para levar a qualquer negócio,
              de qualquer tamanho, a chance de ter a própria vitrine na internet, com páginas que transformam visita em contato.
            </p>
            <p>Não entrego página genérica. Cada site é feito com capricho e pensado para o seu público e o seu nicho.</p>
            <p>
              Sou eu quem conversa com você, faz o briefing e acompanha cada etapa. Quando tiver dúvida, você fala direto comigo.
            </p>
          </div>
          <div className={m.autorLinha} aria-label="Trajetória: 5 anos em automações e dados; hoje, sites sob medida">
            <span>5 anos</span>
            <span>Gestor de automações e analista de dados</span>
            <span className={m.autorOk}>Hoje</span>
            <span className="text-ink">Sites sob medida, da conversa ao site no ar</span>
          </div>
          <button type="button" data-abre="form" data-cta="sobre" className={`${CTA} mt-6 w-full sm:w-auto`}>
            Quero conversar com o Matheus
          </button>
        </AutorCard>
      </Section>

      {/* Porque ter um site */}
      {/* MOTION-014 atrás dos itens; células translúcidas deixam os pontos aparecerem */}
      <Section surface className="relative isolate" title="Por que ter um site é importante">
        <CampoPontos />
        <ul className="grid border-l border-t border-line md:grid-cols-2">
          {PORQUE.map((it, i) => (
            <Reveal as="li" key={it} delay={(i % 2) * 80} className="flex items-center gap-4 border-b border-r border-line bg-[rgba(14,18,22,.55)] p-6 text-corpo text-ink md:last:odd:col-span-2">
              <span aria-hidden className="mono text-eyebrow text-sinal">{String(i + 1).padStart(2, "0")}</span>
              {it}
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* Solução */}
      <Section
        title="O que você recebe: um endereço próprio na internet que trabalha por você"
        intro="Eu crio um site do zero para o seu negócio. Veja como ele resolve o que costuma travar quem ainda não tem um bom site."
      >
        <dl className="grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {SOLUCOES.map(([t, d]) => (
            <Reveal key={t} className="bg-surface p-6">
              <dt className="text-corpo font-medium text-sinal">{t}</dt>
              <dd className="mt-2 text-corpo text-ink-2">{d}</dd>
            </Reveal>
          ))}
        </dl>
        <p className="mt-8 max-w-measure text-corpo text-ink">
          Em todas as partes do site, o visitante encontra um jeito de chamar você no WhatsApp sem procurar.
        </p>
        <button type="button" data-abre="form" data-cta="solucao" className={`${CTA} mt-6`}>
          Quero meu site sob medida
        </button>
      </Section>

      {/* O que muda */}
      <Section surface title="O que muda para você na prática">
        <dl className="grid gap-8 md:grid-cols-2">
          {MUDANCAS.map(([t, d]) => (
            <Reveal key={t} className="border-t border-line-2 pt-5">
              <dt className="text-corpo font-medium text-ink">{t}</dt>
              <dd className="mt-2 text-corpo text-ink-2">{d}</dd>
            </Reveal>
          ))}
        </dl>
      </Section>

      {/* Depoimentos (PROVA-004): caixas prontas, aguardando prints reais autorizados */}
      <Section title="Mensagens de quem já tem o site no ar" intro="Toque em uma mensagem para ampliar.">
        <Depoimentos prints={PRINTS} />
      </Section>

      {/* FAQ em pop-up */}
      <Section compact>
        <div className="text-center">
          <button type="button" data-abre="faq" data-cta="faq" className={CTA}>
            Perguntas frequentes
          </button>
        </div>
      </Section>

      {/* Fim: seção vazia só com o campo de pontos (MOTION-014) */}
      <section id="fim" aria-hidden className="relative isolate h-[60vh] min-h-[320px]">
        <CampoPontos />
      </section>

      <Popup id="form" titulo="Conte um pouco sobre você">
        <SitesLeadForm />
      </Popup>

      <Popup id="faq" titulo="Perguntas frequentes">
        <div className="border-t border-line">
          {FAQ.map(([q, r]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-corpo font-medium text-ink">
                {q}
                <span aria-hidden className="mono mt-0.5 text-sinal transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 text-corpo text-ink-2">{r}</p>
            </details>
          ))}
        </div>
      </Popup>

      <Popup id="detalhes" titulo="Em todos os pacotes">
        <ul className="space-y-3">
          {INCLUSO.map((it) => (
            <li key={it} className="flex gap-3 text-corpo text-ink-2">
              <span aria-hidden className="mt-[0.7em] h-1.5 w-1.5 flex-none bg-sinal" />
              {it}
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-4 border-t border-line pt-6 text-corpo text-ink-2">
          <p>
            <strong className="font-medium text-ink">O que fica com você:</strong> contratar o domínio, que fica no seu nome. Assim o
            endereço é seu, para sempre.
          </p>
          <p>
            <strong className="font-medium text-ink">Prazo de entrega:</strong> 7 dias, a partir do briefing respondido.
          </p>
          <p>
            <strong className="font-medium text-ink">Pagamento:</strong> à vista ou parcelado em até 3x.
          </p>
          <p>O preço de cada pacote é fixo. Você sabe quanto vai pagar antes de começar, e o valor não muda no meio do caminho.</p>
        </div>
      </Popup>

      <BarraFixa />
    </>
  );
}

import type { Metadata } from "next";
import { Section } from "@/components/Section";
import { Container } from "@/components/Container";
import { Eyebrow } from "@/components/Eyebrow";
import { Reveal } from "@/components/Reveal";
import { SitesLeadForm } from "@/components/sites/SitesLeadForm";
import { BarraFixa } from "@/components/sites/BarraFixa";
import { HeroCelular, Converge, Tour3D, CampoPontos, AutorCard, Ondas } from "@/components/sites/Motion";
import m from "@/components/sites/sites.module.css";

const FAIXA_A = ["Entrega em 7 dias", "Preço fixo", "Feito sob medida", "Pronto para o Google"];
const FAIXA_B = ["2 rodadas de ajuste", "Hospedagem inclusa", "Alterações sem cobrança", "Parcelado em 3x"];

/* LP de criação de sites. Copy: ../Estruturação/copy LP sites/copy-lp-sites-accyon.md
   Regra: a página não menciona IA na criação do site nem das imagens. */

export const metadata: Metadata = {
  title: { absolute: "Criação de Sites Sob Medida com Preço Fixo | Accyon" },
  description:
    "Site sob medida, pensado para o seu negócio aparecer no Google e em respostas de IAs e receber contatos no WhatsApp. Preço fixo e prazo definido.",
  robots: { index: false, follow: false }, // noindex até o lançamento
};

const CTA = m.brilho;

function Pend({ children }: { children: React.ReactNode }) {
  return <mark className="bg-[#b5851f] px-1 text-bg">{children}</mark>;
}

const CENAS = [
  "Alguém indica você para um amigo. O amigo procura seu nome no Google e não acha nada. Ou acha um perfil parado desde 2021.",
  "Uma paciente quer saber se a clínica atende o convênio dela. Ela manda mensagem no Instagram, espera a resposta e, enquanto isso, liga para outra clínica.",
  "Você posta todo dia. Mesmo assim, quem vê suas publicações é quase sempre quem já te segue. Cliente novo depende de alguém compartilhar.",
  "Um cliente de empresa pede: \"me manda o site de vocês\". E você manda o @ do Instagram.",
  "Você tem um site, feito com o que dava para fazer na época. Hoje ele abre torto no celular e o telefone que aparece lá nem é mais o seu.",
  "Você faz dez tipos de serviço, mas as pessoas só sabem de um. Não existe um lugar onde esteja tudo explicado.",
  "Alguém procura \"pizzaria perto de mim\" ou \"eletricista no meu bairro\". Os nomes que aparecem não incluem o seu.",
];

const PERDAS: [string, string][] = [
  ["Indicação que esfria.", "A pessoa recebeu seu nome, procurou, não achou nada sólido e deixou para depois. Muitas vezes, o depois não chega."],
  ["Cliente que escolhe quem apareceu primeiro.", "Quem procura no Google costuma decidir entre os que encontra. Se você não está lá, nem entra na comparação."],
  ["Tempo respondendo as mesmas perguntas.", "Horário, endereço, preço, se atende tal coisa. Tudo isso poderia estar explicado num lugar só, aberto 24 horas."],
  ["Um canal que não é seu.", "O Instagram muda as regras quando quer. Se a conta cair ou for invadida, seus contatos vão junto."],
  ["Ser comparado só pelo preço.", "Quando a apresentação parece improvisada, o cliente não vê diferença entre você e o concorrente. Aí sobra o preço como critério."],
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
  ["Seu negócio pode ser encontrado no Google e nas IAs (ferramentas de inteligência artificial, como o ChatGPT).", "O site já nasce preparado para aparecer em buscas e em respostas do ChatGPT, do Gemini e do Claude. A próxima seção explica isso sem termo técnico."],
  ["Os detalhes são revisados antes de você ver.", "Telefone, endereço, links, botões, a leitura no celular. Eu confiro tudo isso para você não descobrir um erro pelo cliente."],
  ["Cada site parte do seu nicho e do seu cliente.", "Não uso modelo pronto com seu logo trocado. Uma clínica precisa passar segurança. Uma pizzaria precisa abrir o apetite e mostrar o cardápio."],
];

const PASSOS: [string, string][] = [
  ["Conversa inicial.", "Você preenche o formulário e a gente conversa pelo WhatsApp. Entendo seu negócio e tiro suas dúvidas. Preencher não gera cobrança nenhuma."],
  ["Briefing.", "Briefing é um questionário sobre o seu negócio: o que você faz, para quem, o que te diferencia. Você responde no seu tempo, e é daqui que sai a base do site."],
  ["Estrutura e textos.", "Eu organizo o que vai em cada parte do site e escrevo os textos a partir das suas respostas."],
  ["Criação.", "Eu desenho e construo o site, pensando no seu nicho e no seu cliente."],
  ["Revisão com você.", "Você vê o site funcionando antes de ele ir ao ar e pede os ajustes. Estão incluídas 2 rodadas de ajuste."],
  ["Site no ar.", "Eu publico, testo tudo de novo no ar e te entrego o link pronto para usar."],
];

const PACOTES: [string, string, string][] = [
  ["Pacote 1", "Site", "Seu site sob medida, com tudo o que você quer apresentar: as seções do seu negócio, os argumentos que levam o visitante a decidir e um formulário que captura os dados de quem se interessa ou leva direto ao seu WhatsApp."],
  ["Pacote 2", "Site + painel de contatos", "Tudo do Pacote 1, mais um painel só seu onde você vê cada contato que chegou pelo site: nome, telefone e o que a pessoa pediu. Nenhum interessado se perde no meio das conversas do WhatsApp."],
  ["Pacote 3", "Site + painel de contatos + imagens exclusivas", "Tudo do Pacote 2, mais um pacote de imagens criadas para o seu negócio, para o site não depender de foto de banco de imagens repetida em mil outros sites."],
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
              Eu crio sites sob medida para negócios de qualquer tamanho. Cada site é pensado para aparecer no Google e levar quem
              visita a chamar você no WhatsApp. O site fica pronto em 7 dias, com preço fixo combinado antes de começar.
            </p>
            <div id="cta-dobra" className="mt-8">
              <a href="#formulario" data-cta="dobra" className={`${CTA} w-full sm:w-auto`}>
                Quero conversar sobre meu site
              </a>
              <p className="mt-3 text-legenda text-ink-2">
                São 4 campos rápidos. Depois, a conversa continua comigo no WhatsApp.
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

      {/* 8. Pacotes (MOTION-016: cards convergem) */}
      <Section className="overflow-x-clip" title="Escolha o seu pacote" intro="Três pacotes, todos com preço fixo e entrega em 7 dias.">
        <Converge className="grid gap-4 lg:grid-cols-3">
          {PACOTES.map(([n, t, d]) => (
            <div key={n} className="flex flex-col border border-line-2 bg-surface p-6">
              <span className="mono text-eyebrow uppercase text-sinal">{n}</span>
              <h3 className="mt-3 text-subtitulo text-ink">{t}</h3>
              <p className="mt-4 text-corpo text-ink-2">{d}</p>
              <div className="mt-auto pt-6">
                <a href="#formulario" data-cta={`pacote-${n.slice(-1)}`} data-pacote={`${n}: ${t}`} className={`${CTA} w-full`}>
                  Quero este pacote
                </a>
              </div>
            </div>
          ))}
        </Converge>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h3 className="text-corpo font-medium text-ink">Em todos os pacotes:</h3>
            <ul className="mt-4 space-y-3">
              {INCLUSO.map((it) => (
                <li key={it} className="flex gap-3 text-corpo text-ink-2">
                  <span aria-hidden className="mt-[0.7em] h-1.5 w-1.5 flex-none bg-sinal" />
                  {it}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-5 text-corpo text-ink-2">
            <p>
              <strong className="font-medium text-ink">O que fica com você:</strong> contratar o domínio, que fica no seu nome.
              Assim o endereço é seu, para sempre.
            </p>
            <p>
              <strong className="font-medium text-ink">Prazo de entrega:</strong> 7 dias, a partir do briefing respondido.
            </p>
            <p>
              <strong className="font-medium text-ink">Pagamento:</strong> à vista ou parcelado em até 3x.
            </p>
            <p>
              O preço de cada pacote é fixo. Você sabe quanto vai pagar antes de começar, e o valor não muda no meio do caminho.
            </p>
            <a href="#formulario" data-cta="pacotes" className={`${CTA} w-full sm:w-auto`}>
              Quero escolher meu pacote
            </a>
          </div>
        </div>
      </Section>

      {/* MOTION-046: tour 3D das telas de exemplo */}
      <section aria-label="Etapas de criação do site" className={m.secAlt}>
        <div className={`${m.cab} container-accyon`}>
          <h2 className="text-titulo font-medium text-ink">Como o seu site é construído</h2>
        </div>
        <Tour3D />
      </section>

      {/* MOTION-040: respiro com ondas atrás da frase */}
      <Ondas frase="feito sob medida." />

      {/* 9. Quem faz (subiu: prova antes da metade da página) */}
      <Section eyebrow="Quem vai fazer o seu site" title="Oi, eu sou Matheus, da Accyon.">
        {/* PROVA-010: scanner na foto; o gráfico antes/depois virou linha do tempo (sem número comprovável ainda) */}
        <AutorCard foto={<span className="p-4 text-center text-legenda"><Pend>[PENDENTE: foto do Matheus]</Pend></span>}>
          <div className="space-y-4 text-corpo text-ink-2">
            <p>
              Trabalhei 5 anos como gestor de automações e analista de dados. Comecei a criar sites para levar a qualquer negócio,
              de qualquer tamanho, a chance de ter a própria vitrine na internet, com páginas que transformam visita em contato.
            </p>
            <p>Não entrego página genérica. Cada site é feito com capricho e pensado para o seu público e o seu nicho.</p>
            <p>
              Sou eu quem conversa com você, faz o briefing e acompanha cada etapa. Quando tiver dúvida, você fala direto comigo.
            </p>
            <p>
              <Pend>[PENDENTE: sites já feitos, com link, ou remover esta linha]</Pend>
            </p>
          </div>
          <div className={m.autorLinha} aria-label="Trajetória: 5 anos em automações e dados; hoje, sites sob medida">
            <span>5 anos</span>
            <span>Gestor de automações e analista de dados</span>
            <span className={m.autorOk}>Hoje</span>
            <span className="text-ink">Sites sob medida, da conversa ao site no ar</span>
          </div>
          <a href="#formulario" data-cta="sobre" className={`${CTA} mt-6 w-full sm:w-auto`}>
            Quero conversar com o Matheus
          </a>
        </AutorCard>
      </Section>

      {/* 2. Identificação */}
      <Section surface title="Se alguma dessas cenas é a sua, esta página é para você">
        <ul className="grid gap-px border border-line bg-line md:grid-cols-2">
          {CENAS.map((c, i) => (
            <Reveal as="li" key={i} delay={(i % 2) * 80} className="bg-surface p-6 text-corpo text-ink-2 md:last:odd:col-span-2">
              <span className="mono mb-3 block text-eyebrow text-sinal">{String(i + 1).padStart(2, "0")}</span>
              {c}
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* 3. Custo de ficar como está */}
      <Section title="O que você perde enquanto as coisas ficam como estão">
        <dl className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {PERDAS.map(([t, d]) => (
            <Reveal key={t} className="border-t border-line-2 pt-5">
              <dt className="text-corpo font-medium text-ink">{t}</dt>
              <dd className="mt-2 text-corpo text-ink-2">{d}</dd>
            </Reveal>
          ))}
        </dl>
      </Section>

      {/* 4. Solução */}
      <Section
        surface
        title="O que você recebe: um endereço próprio na internet que trabalha por você"
        intro="Eu crio um site do zero para o seu negócio. Veja como ele resolve cada cena que você leu acima."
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
        <a href="#formulario" data-cta="solucao" className={`${CTA} mt-6`}>
          Quero meu site sob medida
        </a>
      </Section>

      {/* 5. O que muda */}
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

      {/* 6. SEO e GEO */}
      <Section title="SEO e GEO: o que significam e por que importam para você">
        <div className="grid max-w-[60rem] gap-8 md:grid-cols-2">
          <div>
            <h3 className="text-corpo font-medium text-ink">SEO é o trabalho para o seu site aparecer no Google.</h3>
            <p className="mt-2 text-corpo text-ink-2">
              Quando alguém digita &quot;dentista em Campinas&quot;, o Google escolhe quais sites mostrar. Ele prefere páginas que
              explicam com clareza o que o negócio faz e onde atende. Também conta se a página abre rápido. Eu construo o site
              seguindo esses critérios desde o primeiro dia.
            </p>
          </div>
          <div>
            <h3 className="text-corpo font-medium text-ink">GEO é o mesmo cuidado, só que para as IAs.</h3>
            <p className="mt-2 text-corpo text-ink-2">
              Hoje muita gente pergunta direto ao ChatGPT, ao Gemini ou ao Claude: &quot;qual um bom escritório de contabilidade
              para pequena empresa?&quot;. Essas ferramentas montam a resposta com informações que encontram na internet. Um site
              organizado, com informações claras sobre você, aumenta a chance de o seu negócio aparecer nessas respostas.
            </p>
          </div>
        </div>
        <p className="mt-8 max-w-measure border-l-2 border-sinal pl-5 text-corpo text-ink-2">
          <strong className="font-medium text-ink">Uma conversa franca:</strong> ninguém controla o que o Google ou as IAs
          mostram. Quem promete primeiro lugar está prometendo o que não pode entregar. O que eu faço é deixar seu site do jeito
          que essas ferramentas conseguem ler, entender e recomendar.
        </p>
      </Section>

      {/* 7. Processo */}
      <Section surface title="Do primeiro contato ao site no ar, em 6 passos">
        <ol className="grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {PASSOS.map(([t, d], i) => (
            <Reveal as="li" key={t} className="bg-surface p-6">
              <span className="mono text-eyebrow text-sinal">PASSO {i + 1}</span>
              <h3 className="mt-3 text-corpo font-medium text-ink">{t}</h3>
              <p className="mt-2 text-corpo text-ink-2">{d}</p>
              {i === PASSOS.length - 1 && (
                // COMP-017: checklist que se monta sozinha, em ciclo
                <div className={m.monta} aria-hidden>
                  <div className={m.montaLista}>
                    <div className={m.check}><b>✓</b> Telefone e links conferidos</div>
                    <div className={m.check}><b>✓</b> Abrindo bem no celular</div>
                    <div className={m.check}><b>✓</b> Site no ar</div>
                  </div>
                </div>
              )}
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* 10. Depoimentos: escondido até haver depoimentos reais autorizados */}
      <section hidden aria-label="O que dizem os clientes" />

      {/* 11. FAQ */}
      <Section surface title="Perguntas frequentes">
        <div className="max-w-[52rem] border-t border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 text-corpo font-medium text-ink">
                {q}
                <span aria-hidden className="mono mt-0.5 text-sinal transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-5 text-corpo text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* 12 + 13. CTA final e formulário */}
      <section id="formulario" className="relative isolate py-section">
        <CampoPontos />
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="text-titulo font-medium text-ink">
                Seu próximo cliente vai procurar você. Deixe que ele encontre você
              </h2>
              <p className="mt-5 text-corpo text-ink-2">
                Hoje, alguém pode estar procurando exatamente o que você faz. Com um site, essa pessoa encontra seus serviços
                explicados e um botão para chamar você.
              </p>
              <p className="mt-4 text-corpo text-ink-2">
                São só 4 campos, e preencher não gera cobrança nenhuma. Depois, a gente conversa no WhatsApp.
              </p>
            </div>
            <div>
              <h3 className="mb-6 text-subtitulo text-ink">Conte um pouco sobre o seu negócio</h3>
              <SitesLeadForm />
            </div>
          </div>
        </Container>
      </section>

      <BarraFixa />
    </>
  );
}

import s from "./sites.module.css";

/* Telas de site de EXEMPLO (nomes fictícios), usadas no celular do topo e no
   carrossel 3D até existirem prints de sites reais. A página avisa "exemplos ilustrativos". */

export interface Nicho {
  nicho: string;
  nome: string;
  tag: string;
  titulo: string;
  botao: string;
  itens: string[];
  legenda: string;
  cores: { bg: string; ink: string; hero: string; heroInk: string; accent: string; accentInk: string; card: string };
}

export const NICHOS: Nicho[] = [
  {
    nicho: "Clínica",
    nome: "Clínica Vitalle",
    tag: "Clínica médica",
    titulo: "Cuidado completo para toda a família",
    botao: "Agendar consulta",
    itens: ["Especialidades", "Convênios aceitos", "Como chegar"],
    legenda: "Clínica: especialidades, convênios e agendamento à vista",
    cores: { bg: "#f4f8f7", ink: "#12302c", hero: "#1f6f66", heroInk: "#ffffff", accent: "#7fd1c3", accentInk: "#0d2a26", card: "#ffffff" },
  },
  {
    nicho: "Advocacia",
    nome: "Moraes Advocacia",
    tag: "Escritório de advocacia",
    titulo: "Direito de família com escuta e clareza",
    botao: "Falar com o escritório",
    itens: ["Áreas de atuação", "Quem somos", "Perguntas frequentes"],
    legenda: "Escritório: áreas de atuação explicadas com clareza",
    cores: { bg: "#11161f", ink: "#e9e4da", hero: "#1b2433", heroInk: "#f3ede2", accent: "#c4a46b", accentInk: "#141414", card: "#1b2433" },
  },
  {
    nicho: "Pizzaria",
    nome: "Forno da Vila",
    tag: "Pizzaria",
    titulo: "Pizza de fermentação natural, direto do forno",
    botao: "Ver cardápio",
    itens: ["Cardápio completo", "Horário e entrega", "Pedir no WhatsApp"],
    legenda: "Pizzaria: cardápio, horário e pedido no WhatsApp",
    cores: { bg: "#fff8f0", ink: "#3a1a12", hero: "#b8322a", heroInk: "#fff4e8", accent: "#f2c14e", accentInk: "#3a1a12", card: "#ffffff" },
  },
  {
    nicho: "Eletricista",
    nome: "Volt Serviços Elétricos",
    tag: "Eletricista",
    titulo: "Eletricista na sua região, com orçamento rápido",
    botao: "Pedir orçamento",
    itens: ["Serviços", "Bairros atendidos", "Avaliações"],
    legenda: "Prestador local: serviços e bairros onde atende",
    cores: { bg: "#f6f6f2", ink: "#1d1d1b", hero: "#1d1d1b", heroInk: "#ffffff", accent: "#f5c518", accentInk: "#1d1d1b", card: "#ffffff" },
  },
  {
    nicho: "Loja",
    nome: "Ateliê Flor de Linho",
    tag: "Loja de roupas",
    titulo: "Roupas de linho feitas à mão",
    botao: "Ver coleção",
    itens: ["Vestidos", "Camisas", "Acessórios"],
    legenda: "Loja: produtos por categoria e pedido pelo WhatsApp",
    cores: { bg: "#f7f3ee", ink: "#3b3330", hero: "#d8c8b8", heroInk: "#2f2724", accent: "#6d597a", accentInk: "#ffffff", card: "#ffffff" },
  },
  {
    nicho: "Salão",
    nome: "Studio Bela Unha",
    tag: "Manicure e nail design",
    titulo: "Unhas impecáveis, com hora marcada",
    botao: "Agendar horário",
    itens: ["Serviços e valores", "Galeria", "Endereço"],
    legenda: "Salão: serviços, galeria e agendamento",
    cores: { bg: "#fff5f7", ink: "#4a2230", hero: "#e07a9b", heroInk: "#ffffff", accent: "#4a2230", accentInk: "#ffffff", card: "#ffffff" },
  },
];

export function MockSite({ n }: { n: Nicho }) {
  const c = n.cores;
  return (
    <div
      className={s.mock}
      style={
        {
          "--m-bg": c.bg,
          "--m-ink": c.ink,
          "--m-hero": c.hero,
          "--m-hero-ink": c.heroInk,
          "--m-accent": c.accent,
          "--m-accent-ink": c.accentInk,
          "--m-card": c.card,
        } as React.CSSProperties
      }
      aria-hidden
    >
      <div className={s.mockBar}>
        <span>{n.nome}</span>
        <i />
      </div>
      <div className={s.mockHero}>
        <div className={s.mockTag}>{n.tag}</div>
        <div className={s.mockTitle}>{n.titulo}</div>
        <span className={s.mockBtn}>{n.botao}</span>
      </div>
      <div className={s.mockCards}>
        {n.itens.map((it) => (
          <div key={it} className={s.mockCard}>
            <b />
            {it}
          </div>
        ))}
      </div>
      <span className={s.mockZap} />
    </div>
  );
}

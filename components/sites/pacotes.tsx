import m from "./sites.module.css";

/* Dados e cartão dos 3 pacotes (COMP-017 exato). Usado na LP e na simulação. */
/* COMP-017: o que se monta no quadro de cada cartão */
export const MONTA: Record<string, string[]> = {
  site: ["Site sob medida", "SEO e GEO", "WhatsApp direto"],
  painel: ["Tudo do Pacote 1", "Painel de contatos", "Cada pedido registrado"],
  ensaio: ["Site + painel", "Ensaio fotográfico", "10 imagens para as redes"],
};

export const PACOTES: [string, string, string, string][] = [
  ["Pacote 1", "Site", "Pensado sob medida, com tudo o que você deseja apresentar: seções, copies, imagens, movimento, SEO e GEO, chamadas para ação direto para o WhatsApp.", "site"],
  ["Pacote 2", "Site + painel de contatos", "Pacote 1 + painel só seu onde acompanha cada contato registrado pelo site: nome, telefone e o que a pessoa pediu. Registros em sistema além das conversas do WhatsApp.", "painel"],
  ["Pacote 3", "Site + painel de contatos + imagens exclusivas", "Pacote 1 e 2 + ensaio fotográfico seu com 10 imagens geradas para as suas redes sociais.", "ensaio"],
];

export function CartaoPacote({ p: [n, t, d, chave], className = "" }: { p: (typeof PACOTES)[number]; className?: string }) {
  return (
    <article className={`${m.kCard} ${className}`}>
      <div className={m.kCorpo}>
        <span className={m.kBadge}>{n.toUpperCase()}</span>
        <h3>{t}</h3>
        <p>{d}</p>
        <button type="button" data-abre="form" data-pacote={chave} data-cta={`pacote-${chave}`} className={`${m.brilho} mt-5 w-full`}>
          Quero este pacote
        </button>
      </div>
      <div className={m.monta} aria-hidden>
        <div className={m.montaLista}>
          {MONTA[chave].map((it) => (
            <span key={it} className={m.check}>
              <b>✓</b>&nbsp; {it}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

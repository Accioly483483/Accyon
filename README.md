# Accyon

Site institucional/comercial (landing pages) + painel admin de leads.

- **Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v3 · Supabase · Vercel
- **LPs:** identidade do Accyon Brand Book (dark, Space Grotesk + IBM Plex Mono, Azul de Sinal). Multi-step forms.
- **Painel admin (`/login`, `/admin`):** design system v4 (dual-mode dark/light, OKLCH). Abas: Dashboard, Leads, Kanban, Biblioteca e Configurações. Fonte do painel (Hanken Grotesk) hospedada em `app/(admin)/fonts` via `next/font/local`.

## Rodar local

```bash
npm install
cp .env.example .env.local   # e preencher as chaves do Supabase
npm run dev
```

## Home (desde 2026-12-28)

- Hero: `components/HeroIris.tsx` (HERO-008). Parado, a pessoa cobre "você."; na rolagem ela recua, a lente acende e uma onda azul passa e some. Imagens em `public/hero/`.
- Cartas: `components/CartasEspecialidades.tsx` (HERO-011 só com a pilha, sem anel). Imagens 864x950 em `public/cartas/`; "Processos comerciais" ainda usa desenho. Lista única em `content/especialidades.ts` (cartas e pop-up).
- "Falar com especialista" (`components/EspecialistaButton.tsx`) abre o WhatsApp e não grava lead. O formulário que grava segue só em `/contato`.
- `/solucoes`, `/faq` e `/contato` saíram do menu, mas continuam no ar e no sitemap.
- Pendências: alinhar `/solucoes`, `/faq` e `llms.txt` às novas especialidades; sem uso no código: `Pipoca.tsx`, `OpenLeadModalButton.tsx`, vídeo `net-connect1`.

## Kanbans (migration `0006`)

- `/admin/kanban` é o hub (`KanbanHub.tsx`): criar (etapas básicas ou cópia de outro), renomear, reordenar e excluir. Cada quadro abre em `/admin/kanban/<slug>`; renomear não muda o slug.
- A lead não guarda o Kanban: `accyon_leads.status` é o slug da etapa, único entre todos, e `accyon_etapas.kanban` diz de qual quadro ela é. Mudar de Kanban é mudar a etapa (ficha do card).
- "Venda de sites - Accyon" (`KANBAN_SITE`, slug `venda-de-sites-accyon`) recebe as leads do site, as de status desconhecido e não pode ser excluído. Etapa de outro Kanban leva o slug dele na frente, para nunca ocupar `novo`.
- `cadastro`: `completo` (formulário de lead) ou `simples` (só título; padrão dos novos). Só Kanban vazio pode ser excluído.
- Etiquetas e campos valem para todos. O Dashboard mostra um Kanban por vez (`?k=<slug>`).

## Funil, etiquetas e campos (migration `0005`)

- Etapas do Kanban em `accyon_etapas` (slug gravado em `accyon_leads.status`; tipo aberta/ganho/perdido alimenta conversão e valores). Criar, renomear, cor, tipo, mover e excluir pelo "⋯" de cada coluna e "+ Etapa". Excluir pede para onde vão as leads.
- Etiquetas (`accyon_etiquetas`) e campos (`accyon_campos`; tipos texto, texto longo, número, Valor (R$), data, lista, botões, caixas, sim/não, link) em `/admin/configuracoes`. Valores na lead: `etiquetas uuid[]` e `campos jsonb` (`{id do campo: valor}`), editados na ficha do contato; "no card" mostra no Kanban.
- Configuração lida no layout do painel (`lib/db-config.ts`) e distribuída por `components/admin/ConfigProvider.tsx`. Ações em `app/(admin)/admin/config-actions.ts` (valida valor por tipo; link só http/https).
- Pendências: ids de etiqueta/campo excluídos ficam órfãos nas leads (ignorados; limpar com SQL se pesar); novas métricas do Dashboard o usuário pede depois.
- Testar local: a sessão do painel no Chrome vale para qualquer porta de `localhost` (cookie é por host), então `next dev -p 3100` abre logado sem digitar senha.
- Dashboard (`/admin/dashboard?p=7|30|90|tudo`): totais, conversão, ticket médio e R$ por etapa (soma dos campos Valor), séries no tempo, origem, etiqueta, nicho, cidade, campos de escolha e Biblioteca por categoria.

## Biblioteca de padrões (`/admin/biblioteca`)

Repertório de padrões de páginas de referência (hero, motion, oferta, copy...), um registro por código (`HERO-001`, `MOTION-003`...).

- Tabela `accyon_biblioteca` (migration `0002`; coluna `demo` na `0003`), lida só pelo servidor com a service role.
- Galeria: cards com o demo rodando em miniatura (`components/admin/DemoThumb.tsx` + rota `app/(admin)/admin/biblioteca/[codigo]/demo`), agrupados por categoria, com site de origem no nome, esforço, tickets e alerta; filtros por site, ticket e só com demo. Tudo derivado do `.md` (sem coluna nova).
- Demos ao vivo: o upsert lê `demos/<CODIGO>.html` ao lado do `.md` e grava na coluna `demo`. A entrada mostra o demo em iframe isolado (`components/admin/DemoFrame.tsx`, sandbox `allow-scripts` sem same-origin): Desktop = tela virtual 1280x720 em escala, Celular = 390x640, ↻ Reiniciar. O índice marca "▶ demo".
- Fonte: um `.md` por análise em `../../Biblioteca de Paginas/` (formato e processo no README daquela pasta).
- Gravar: `node --env-file=.env.local scripts/biblioteca-upsert.mjs "<arquivo.md>" --dry` (confere) e sem `--dry` (grava). Cumulativo: código existente tem o conteúdo trocado e as URLs somadas.
- Renderização: `components/admin/BriefingMarkdown.tsx` (subconjunto de markdown, sem HTML cru).

## LP de criação de sites (`/sites`, futuro `sites.accyon.com.br`)

- No ar desde 2026-12-13 em https://www.accyon.com.br/sites (`noindex`). Layout próprio em `app/(sites)/layout.tsx` (cabeçalho enxuto, fonte Inter só aqui).
- `middleware.ts` serve `/sites` na raiz quando o host começa com `sites.`. Domínio `sites.accyon.com.br` já ligado ao projeto `accyon` na Vercel; falta o registro no DNS (Hostinger, nameservers dns-parking.com): `CNAME sites → 9174c1f1cb23ee42.vercel-dns-017.com.`
- Formulário em pop-up (`components/sites/Popup.tsx` + `SitesLeadForm.tsx`): pacote, nome, Instagram, WhatsApp com DDI e empresa. Grava em `accyon_leads` (`form_slug = "lp-sites"`, `respostas = {instagram, pacote}` validados no servidor) e abre o WhatsApp 5521979700821 com "Oi, Matheus. Quero fechar o pacote ...". Todo botão de conversão é `[data-abre="form"]`; o cartão de pacote manda `data-pacote`.
- Pacotes: `components/sites/pacotes.tsx` (dados + cartão COMP-017 exato). No celular/tablet viram carrossel de deslizar com encaixe; no computador, 3 lado a lado.
- Outros pop-ups: "Mais detalhes" (o que vem em todos os pacotes) e "Perguntas frequentes".
- Depoimentos (PROVA-004, `components/sites/Depoimentos.tsx`): 6 caixas com `[PENDENTE]` visível até chegarem prints reais autorizados (preencher `PRINTS` na página com `src` e legenda).
- Motions da Biblioteca em azul Accyon (`Motion.tsx` + `sites.module.css`): HERO-012, MOTION-045, MOTION-016, MOTION-046, CTA-004, MOTION-014 ("Por que ter um site" e o fim), MOTION-040, PROVA-010 (foto revelada junto com a linha do scanner), COMP-017.
- Copy: `../Estruturação/copy LP sites/copy-lp-sites-accyon.md` (defasado em relação à página, que é a versão vigente). Roteiro do vídeo de 1:30: `../Estruturação/copy LP sites/roteiro-video-lp-sites.md`. Regra: a página não menciona IA na criação do site nem das imagens.
- Lead "Teste LP Sites" no banco é de teste (2026-12-12).
- Pendências: CNAME no DNS; prints dos depoimentos; vídeo (seção entra depois dos pacotes quando gravado); tirar o `noindex` no lançamento; apagar o lead de teste (só com ordem).

## Documentação de referência

Regras de design, copy e formulários ficam em `../Estruturação/` (fora deste repo):

- `Regras gerais da id visual - MD/design-landingpage-mauriciothomas-tlbc.md`
- `identidade visual - LP/Brandbook/Accyon Brand Book.dc.html`
- `identidade visual - Painel admin/ID visual all black e all white (switch) - painel-admin-design-system-v4 (1).md`
- `estrutura tecnica dos formularios/construcao_da_estrutura_dos_formularios_pra_LP.md`
- `estrutura geral da copy da home e dos serviços especificos/Copy - site - Accyon.docx`
- `SEO e GEO/prompt-mestre-seo-geo-accyon.md`

## Fases

0. Fundação (base Next + Tailwind) — **feito**
1. Design system das LPs — **feito**
2. Home — **feito**
3. Infra de formulários + Supabase (`accyon_leads`) — **feito**
4. 5 LPs de serviço — **feito**
5. Contato + institucionais (glossário, privacidade) — **feito**
6. Camada SEO/GEO (JSON-LD, robots, sitemap, llms.txt) — **feito**
7. Performance (PageSpeed/GTmetrix)
8. Painel admin — **feito** (Dashboard, Leads, Kanban com etapas editáveis, Biblioteca, Configurações; no ar desde 2026-12-17)
9. Entrega

Sem blog: escopo removido pelo usuário na Fase 6.

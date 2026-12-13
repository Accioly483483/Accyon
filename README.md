# Accyon

Site institucional/comercial (landing pages) + painel admin de leads.

- **Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v3 · Supabase · Vercel
- **LPs:** identidade do Accyon Brand Book (dark, Space Grotesk + IBM Plex Mono, Azul de Sinal). Multi-step forms.
- **Painel admin (`/login`, `/admin`):** design system v4 (dual-mode dark/light, OKLCH). Abas: Leads, Kanban e Biblioteca. Fonte do painel (Hanken Grotesk) hospedada em `app/(admin)/fonts` via `next/font/local`.

## Rodar local

```bash
npm install
cp .env.example .env.local   # e preencher as chaves do Supabase
npm run dev
```

## Biblioteca de padrões (`/admin/biblioteca`)

Repertório de padrões de páginas de referência (hero, motion, oferta, copy...), um registro por código (`HERO-001`, `MOTION-003`...).

- Tabela `accyon_biblioteca` (migration `0002`; coluna `demo` na `0003`), lida só pelo servidor com a service role.
- Galeria: cards com o demo rodando em miniatura (`components/admin/DemoThumb.tsx` + rota `app/(admin)/admin/biblioteca/[codigo]/demo`), agrupados por categoria, com site de origem no nome, esforço, tickets e alerta; filtros por site, ticket e só com demo. Tudo derivado do `.md` (sem coluna nova).
- Demos ao vivo: o upsert lê `demos/<CODIGO>.html` ao lado do `.md` e grava na coluna `demo`. A entrada mostra o demo em iframe isolado (`components/admin/DemoFrame.tsx`, sandbox `allow-scripts` sem same-origin): Desktop = tela virtual 1280x720 em escala, Celular = 390x640, ↻ Reiniciar. O índice marca "▶ demo".
- Fonte: um `.md` por análise em `../../Biblioteca de Paginas/` (formato e processo no README daquela pasta).
- Gravar: `node --env-file=.env.local scripts/biblioteca-upsert.mjs "<arquivo.md>" --dry` (confere) e sem `--dry` (grava). Cumulativo: código existente tem o conteúdo trocado e as URLs somadas.
- Renderização: `components/admin/BriefingMarkdown.tsx` (subconjunto de markdown, sem HTML cru).

## LP de criação de sites (`/sites`, futuro `sites.accyon.com.br`)

- Página em `app/(sites)/sites/page.tsx`, layout próprio (cabeçalho enxuto, sem menu). `noindex` até o lançamento.
- `middleware.ts` serve `/sites` na raiz quando o host começa com `sites.`. Falta: domínio na Vercel e CNAME no DNS.
- Formulário `components/sites/SitesLeadForm.tsx`: 4 campos, grava em `accyon_leads` com `form_slug = "lp-sites"` (sem e-mail; dedup só por WhatsApp) e abre o WhatsApp com mensagem pronta.
- Copy: `../Estruturação/copy LP sites/copy-lp-sites-accyon.md`. Regra: a página não menciona IA na criação do site nem das imagens.
- Topo e motions vindos da Biblioteca, em azul Accyon (`components/sites/Motion.tsx` + `sites.module.css`, sem GSAP): HERO-012 (celular girando com a rolagem), MOTION-045 (faixas cruzadas), MOTION-016 (3 pacotes convergindo), MOTION-046 (exato do demo, em azul: 8 etapas desenhadas, "Como o seu site é construído"), CTA-004 em todos os botões (`.brilho`), fonte Inter só nesta LP (layout do grupo `(sites)`), MOTION-014 (campo de pontos atrás do CTA final e formulário), MOTION-040 (ondas atrás de "feito sob medida.", depois do tour), PROVA-010 (card do fundador com scanner; o gráfico antes/depois virou linha do tempo até haver número comprovável com fonte), COMP-017 (checklist em ciclo no passo 6). Telas do celular e do tour: sites de exemplo com nomes fictícios (`components/sites/MockSite.tsx`), marcados como ilustrativos; trocar por prints reais quando houver portfólio.
- Lead "Teste LP Sites" no banco é de teste (2026-12-12).
- Correção de segurança do `/api/leads` (dedup parametrizado, resposta sem dados pessoais) já publicada sozinha em 2026-12-13 (commit `a3608c5` no GitHub). O `main` local ainda tem os commits da LP + as mesmas correções: antes de publicar a LP, rodar `git pull --rebase` (as correções repetidas somem no rebase) e conferir `git log origin/main..HEAD`.
- Estado (2026-12-13): rodando só local (`npm run dev`, abrir `/sites`), nunca publicada. Pendências: foto do Matheus e sites já feitos (marcados em amarelo na página); número comprovável para a barra do PROVA-010 (opcional); domínio `sites.accyon.com.br` na Vercel + CNAME no DNS; tirar o `noindex` no lançamento; apagar o lead de teste (só com ordem).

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
8. Painel admin — **feito** (Leads, Kanban, Biblioteca)
9. Entrega

Sem blog: escopo removido pelo usuário na Fase 6.

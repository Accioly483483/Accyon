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

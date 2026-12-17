# Deploy — Accyon

## Variáveis de ambiente (Vercel → Project → Settings → Environment Variables)

Copiar de `.env.local`. Marcar para **Production, Preview e Development**.

| Variável | Origem | Obrigatória |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API | sim |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API (`anon` `public`) | sim |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API (`service_role` `secret`) — **secreta** | sim |
| `NEXT_PUBLIC_SITE_URL` | `https://accyon.com.br` (domínio final) | sim |
| `ADMIN_EMAILS` | e-mails com acesso ao `/admin`, separados por vírgula | sim |
| `NEXT_PUBLIC_GA4_ID` | GA4 Measurement ID | não (fase 2) |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel ID | não (fase 2) |
| `META_CAPI_TOKEN` | Meta Conversions API token | não (fase 2) |

Sem `NEXT_PUBLIC_SUPABASE_*` / `SUPABASE_SERVICE_ROLE_KEY` o build quebra.
Sem `ADMIN_EMAILS` o `/admin` bloqueia todo mundo.

## Como publica hoje (2026-12-10)

- Um único projeto Vercel, **accyon**, serve o site (`www.accyon.com.br`) e o painel (`app-nine-ivory-52.vercel.app/admin`, alias do mesmo deploy). O projeto `app` não existe mais, apesar de `.vercel/project.json` ainda citar esse nome.
- Desde 2026-12-14 o `git push` no `main` **não publica** (a integração Git da Vercel não dispara deploy). Push é só backup, e só com ordem expressa.
- Publicar (só com ordem): de uma cópia limpa do commit, nunca da pasta de trabalho (outras sessões deixam alterações sem commit aqui):
  `git archive <sha> | tar -x -C <pasta temporária>`, copiar `.vercel/` para lá e rodar `vercel deploy --prod --yes` dentro dela.
- Antes: `git log` do que vai junto (commits de outras sessões também sobem) e `npm run build` local. Se o build local acusar `PageNotFoundError: /_document`, apagar `.next` e rodar de novo.
- Depois: `vercel ls` (deploy com erro não substitui produção) e abrir site e painel.
- Fontes: o painel não usa mais `next/font/google` (a Hanken Grotesk quebrou o build no Vercel em 2026-12-10). Se outra fonte do Google falhar igual, hospedar o `.woff2` no projeto com `next/font/local`.

## Passos (configuração inicial)

1. `vercel link` (uma vez) — vincula a pasta ao projeto Vercel.
2. Definir as variáveis acima (dashboard ou `vercel env add NOME preview production`).
3. **Preview:** `vercel deploy` → gera URL de preview (não é o domínio).
4. **Produção:** `vercel deploy --prod` → publica no domínio. **Só depois de**:
   - preencher CNPJ / endereço / e-mail do encarregado em `/privacidade` (+ revisão jurídica);
   - trocar WhatsApp e e-mail placeholder em `/contato` e no footer;
   - apontar `accyon.com.br` para a Vercel (Project → Domains).
5. Pós-launch: enviar `sitemap.xml` ao Google Search Console e ao Bing Webmaster Tools.

## Banco

O Supabase é **compartilhado** com outro app. Tabelas da Accyon têm prefixo `accyon_`.
Migrações (rodar no SQL Editor, uma vez cada):
- `supabase/migrations/0001_accyon_leads.sql` — já feito.
- `supabase/migrations/0002_accyon_biblioteca.sql` — já feito (2026-12-10).
- `supabase/migrations/0003_accyon_biblioteca_demo.sql` — já feito (2026-12-10).
- `supabase/migrations/0004_accyon_leads_notas.sql` — já feito.
- `supabase/migrations/0005_accyon_etapas_etiquetas_campos.sql` — já feito (2026-12-17). Obrigatória antes de publicar o painel com Dashboard/Configurações.
Nunca tocar em `leads`, `agenda_blocos`, `respondentes`.

## Admin

`accioly483@gmail.com` já é usuário do Supabase Auth (conta compartilhada com outro app).
Entra no `/admin` com a senha atual dessa conta. Trocar a senha afeta o outro app.
Alternativa mais limpa: criar um usuário dedicado (ex. `suporte+accyon@...`) e pôr em `ADMIN_EMAILS`.

## Notas

- `/style-guide` é QA interno (`noindex`). Remover antes do launch se quiser.
- `/admin`, `/login`, `/api/*` já saem com `no-store` + `X-Robots-Tag: noindex`.
- Headers de segurança (HSTS, X-Frame-Options, etc.) em `next.config.ts`.

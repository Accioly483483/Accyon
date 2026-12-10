-- Accyon · biblioteca de padrões de páginas (aba /admin/biblioteca)
-- Projeto Supabase COMPARTILHADO: prefixo accyon_.
--
-- Rodar uma vez: Supabase Dashboard > SQL Editor > New query > colar tudo > Run.

create table if not exists public.accyon_biblioteca (
  codigo      text primary key,                -- HERO-001, MOTION-012, ANALISE-001...
  nome        text not null,
  categoria   text not null,                   -- Hero, Motion, Cor, Tipografia, Análise...
  tickets     text[] not null default '{}',    -- {300,600,1000}
  paginas     text[] not null default '{}',    -- URLs onde o padrão foi visto
  conteudo    text not null default '',        -- markdown da entrada completa
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists accyon_biblioteca_categoria_idx on public.accyon_biblioteca (categoria);

-- RLS ligado, sem policies: só a service_role (painel no server e script local) acessa.
alter table public.accyon_biblioteca enable row level security;

comment on table public.accyon_biblioteca is 'Biblioteca de padrões de páginas (análises de referência). Escrita via scripts/biblioteca-upsert.mjs (service role).';

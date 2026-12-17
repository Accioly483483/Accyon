-- Accyon · etapas do kanban editáveis, etiquetas e campos personalizados.
-- Rodar uma vez: Supabase Dashboard > SQL Editor > New query > colar tudo > Run.
-- Idempotente: pode rodar de novo sem duplicar nada.

-- Etapas do funil. accyon_leads.status guarda o slug (texto), como antes.
-- tipo: aberta | ganho | perdido (o Dashboard usa para conversão e valores).
create table if not exists public.accyon_etapas (
  slug   text primary key,
  nome   text not null,
  cor    text not null default '#64748b',
  ordem  int  not null default 0,
  tipo   text not null default 'aberta' check (tipo in ('aberta', 'ganho', 'perdido'))
);

insert into public.accyon_etapas (slug, nome, cor, ordem, tipo) values
  ('novo',       'Novo',       '#64748b', 0, 'aberta'),
  ('em_contato', 'Em contato', '#3b82f6', 1, 'aberta'),
  ('reuniao',    'Reunião',    '#8b5cf6', 2, 'aberta'),
  ('proposta',   'Proposta',   '#f59e0b', 3, 'aberta'),
  ('fechado',    'Fechado',    '#22c55e', 4, 'ganho'),
  ('perdido',    'Perdido',    '#ef4444', 5, 'perdido')
on conflict (slug) do nothing;

create table if not exists public.accyon_etiquetas (
  id     uuid primary key default gen_random_uuid(),
  nome   text not null,
  cor    text not null default '#3b82f6',
  ordem  int  not null default 0
);

-- tipo: texto | texto_longo | numero | valor | data | lista | botoes | multipla | sim_nao | link
-- opcoes: lista de textos (só lista, botoes e multipla usam).
create table if not exists public.accyon_campos (
  id        uuid primary key default gen_random_uuid(),
  nome      text not null,
  tipo      text not null,
  opcoes    text[]  not null default '{}',
  no_card   boolean not null default false,
  ordem     int     not null default 0
);

-- Na lead: ids das etiquetas e valores dos campos ({ "<id do campo>": valor }).
alter table public.accyon_leads add column if not exists etiquetas uuid[] not null default '{}';
alter table public.accyon_leads add column if not exists campos    jsonb  not null default '{}';

-- Mesmo regime das outras tabelas accyon_: RLS ligado, sem policies, só service_role.
alter table public.accyon_etapas    enable row level security;
alter table public.accyon_etiquetas enable row level security;
alter table public.accyon_campos    enable row level security;

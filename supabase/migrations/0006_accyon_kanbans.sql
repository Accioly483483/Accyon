-- Accyon · vários Kanbans no painel (hub em /admin/kanban).
-- Rodar uma vez: Supabase Dashboard > SQL Editor > New query > colar tudo > Run.
-- Idempotente: pode rodar de novo sem duplicar nada. Não altera nenhuma lead.

-- cadastro: completo (formulário de lead) | simples (card só exige título).
create table if not exists public.accyon_kanbans (
  slug      text primary key,
  nome      text not null,
  cadastro  text not null default 'simples' check (cadastro in ('completo', 'simples')),
  ordem     int  not null default 0
);

-- O funil que já existe. O slug é fixo (KANBAN_SITE em lib/lead-status.ts):
-- é nele que caem as leads do site. O nome pode mudar pelo painel.
insert into public.accyon_kanbans (slug, nome, cadastro, ordem) values
  ('venda-de-sites-accyon', 'Venda de sites - Accyon', 'completo', 0)
on conflict (slug) do nothing;

-- Cada etapa pertence a um Kanban. Como accyon_leads.status guarda o slug da
-- etapa, que é único, a etapa já diz em qual Kanban a lead está.
-- O default põe as etapas atuais no funil existente.
alter table public.accyon_etapas
  add column if not exists kanban text not null default 'venda-de-sites-accyon'
  references public.accyon_kanbans (slug) on delete cascade;

-- Mesmo regime das outras tabelas accyon_: RLS ligado, sem policies, só service_role.
alter table public.accyon_kanbans enable row level security;

notify pgrst, 'reload schema';

-- Conferência: deve listar as etapas atuais, todas em venda-de-sites-accyon.
select kanban, ordem, nome from public.accyon_etapas order by kanban, ordem;

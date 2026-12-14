-- Accyon · notas do usuário em cada lead (editadas no modal do painel/kanban).
-- Rodar uma vez: Supabase Dashboard > SQL Editor > New query > colar > Run.

alter table public.accyon_leads add column if not exists notas text not null default '';

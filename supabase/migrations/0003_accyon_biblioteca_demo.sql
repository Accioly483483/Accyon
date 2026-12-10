-- Accyon · biblioteca: demo ao vivo por entrada (HTML independente, exibido em iframe sandbox no painel).
-- Rodar uma vez: Supabase Dashboard > SQL Editor > New query > colar > Run.
-- Só acrescenta a coluna; não altera dados existentes.

alter table public.accyon_biblioteca add column if not exists demo text;

comment on column public.accyon_biblioteca.demo is 'HTML completo do demo (fonte: Biblioteca de Paginas/demos/<codigo>.html). Null = sem demo.';

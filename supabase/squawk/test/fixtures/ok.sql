set lock_timeout = '1s';
set statement_timeout = '5s';
alter table public.notes add column if not exists body text;

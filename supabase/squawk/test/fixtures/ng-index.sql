set lock_timeout = '1s';
set statement_timeout = '5s';
create index if not exists notes_body_idx on public.notes (body);

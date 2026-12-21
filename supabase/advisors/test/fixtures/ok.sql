create table public.notes (id bigint generated always as identity primary key, owner_id uuid not null);
alter table public.notes enable row level security;
create policy "owner reads" on public.notes for select to authenticated
  using ((select auth.uid()) = owner_id);
create index notes_owner_id_idx on public.notes (owner_id);

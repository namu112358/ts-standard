create table public.owners (id bigint generated always as identity primary key);
alter table public.owners enable row level security;
create policy "all read" on public.owners for select to authenticated using (true);
create table public.notes (
  id bigint generated always as identity primary key,
  owner_id bigint not null references public.owners (id)
);
alter table public.notes enable row level security;
create policy "all read" on public.notes for select to authenticated using (true);

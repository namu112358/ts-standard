create table public.notes (id bigint primary key, body text not null);

create function public.note_body(note_id bigint) returns text
language plpgsql
set search_path = ''
as $$
declare
  found_body text;
begin
  select n.body into found_body from public.notes as n where n.id = note_id;
  return found_body;
end;
$$;

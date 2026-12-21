create table public.notes (id bigint primary key, body text not null);

create function public.note_title(note_id bigint) returns text
language plpgsql
set search_path = ''
as $$
declare
  found_title text;
begin
  select n.title into found_title from public.notes as n where n.id = note_id;
  return found_title;
end;
$$;

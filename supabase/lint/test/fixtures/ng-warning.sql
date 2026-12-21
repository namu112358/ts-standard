create table public.notes (id bigint primary key, body text not null);

create function public.note_length(note_id bigint) returns integer
language plpgsql
set search_path = ''
as $$
declare
  body_length integer;
begin
  select n.body into body_length from public.notes as n where n.id = note_id;
  return body_length;
end;
$$;

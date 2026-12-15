-- TECH-04 : barème des points et niveaux (à faire confirmer par le PO).
-- 10 points par participation validée ; niveau = 1 + partie entière(total / 50).

create function public.points_par_participation()
returns integer
language sql immutable set search_path = ''
as $$ select 10 $$;

create function public.niveau(p_total integer)
returns integer
language sql immutable set search_path = ''
as $$ select 1 + greatest(coalesce(p_total, 0), 0) / 50 $$;

-- Crédit automatique : quand la présence d'un citoyen passe à « validée », ses points sont posés par la base.
-- (Points d'un groupe : US-G03, calculés selon le nombre de présents.)
create function public.crediter_points()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.presence_validee and not old.presence_validee
     and (select p.role from public.profils p where p.id = new.profil_id) = 'citoyen' then
    new.points_gagnes := public.points_par_participation();
  elsif not new.presence_validee then
    new.points_gagnes := 0;
  end if;
  return new;
end;
$$;

revoke execute on function public.crediter_points() from public, anon, authenticated;

create trigger inscriptions_crediter_points
  before update of presence_validee on public.inscriptions
  for each row execute function public.crediter_points();

-- US-C03 : liste des actions à venir avec les places restantes.

-- Places restantes = nb_places − somme des nb_participants inscrits.
-- security definer : compte TOUTES les inscriptions, alors que l'appelant ne voit que les siennes.
-- Ne révèle qu'un nombre, jamais qui est inscrit.
create function public.places_restantes(p_action_id uuid)
returns integer
language sql stable security definer set search_path = ''
as $$
  select a.nb_places - coalesce(
    (select sum(i.nb_participants) from public.inscriptions i where i.action_id = a.id), 0
  )::integer
  from public.actions a
  where a.id = p_action_id
$$;

revoke execute on function public.places_restantes(uuid) from public, anon;
grant execute on function public.places_restantes(uuid) to authenticated;

-- Vue « security_invoker » : la RLS et les droits par colonne de l'appelant s'appliquent
-- (code_presence n'y figure pas).
create view public.actions_a_venir
with (security_invoker = true)
as
select
  a.id,
  a.association_id,
  a.titre,
  a.date,
  a.lieu,
  a.point_rdv,
  a.materiel,
  a.nb_places,
  public.places_restantes(a.id) as places_restantes
from public.actions a
where a.date >= now();

revoke all on public.actions_a_venir from anon, authenticated;
grant select on public.actions_a_venir to authenticated;

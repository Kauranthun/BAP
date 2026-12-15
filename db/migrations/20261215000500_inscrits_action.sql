-- US-A02 : l'association voit les inscrits de SES actions (noms et nombre de participants, groupes compris).
-- Fonction security definer plutôt qu'une policy plus large sur profils :
-- on n'expose que ces colonnes, et uniquement à l'association propriétaire de l'action.
create function public.inscrits_action(p_action_id uuid)
returns table (
  inscription_id uuid,
  nom text,
  role public.role_profil,
  type_structure public.type_structure,
  nom_referent text,
  nb_participants integer,
  presence_validee boolean
)
language sql stable security definer set search_path = ''
as $$
  select i.id, p.nom, p.role, p.type_structure, p.nom_referent, i.nb_participants, i.presence_validee
  from public.inscriptions i
  join public.actions a on a.id = i.action_id
  join public.profils p on p.id = i.profil_id
  where i.action_id = p_action_id
    and a.association_id = auth.uid()
  order by i.cree_le, p.nom
$$;

revoke execute on function public.inscrits_action(uuid) from public, anon;
grant execute on function public.inscrits_action(uuid) to authenticated;

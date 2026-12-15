-- US-G03 : le référent valide la présence du groupe avec le code de présence, le jour J, une fois.
-- Points du groupe = barème (10) × nombre de présents, plafonné au nombre d'inscrits du groupe.
create function public.valider_presence_groupe(p_action_id uuid, p_code text, p_nb_presents integer)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_inscription public.inscriptions%rowtype;
  v_action public.actions%rowtype;
  v_points integer;
begin
  if public.mon_role() is distinct from 'groupe' then
    raise exception 'validation_reservee_groupes' using errcode = 'BAP06';
  end if;

  select * into v_inscription from public.inscriptions i
  where i.action_id = p_action_id and i.profil_id = auth.uid()
  for update;
  if not found then
    raise exception 'pas_inscrit' using errcode = 'BAP02';
  end if;

  if v_inscription.presence_validee then
    raise exception 'presence_deja_validee' using errcode = 'BAP05';
  end if;

  select * into v_action from public.actions a where a.id = p_action_id;
  if not public.est_jour_j(v_action.date) then
    raise exception 'hors_jour_action' using errcode = 'BAP03';
  end if;

  if upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g')) <> v_action.code_presence then
    raise exception 'code_invalide' using errcode = 'BAP04';
  end if;

  if p_nb_presents is null or p_nb_presents < 1 then
    raise exception 'nb_presents_invalide' using errcode = 'BAP07';
  end if;

  v_points := public.points_par_participation() * least(p_nb_presents, v_inscription.nb_participants);
  update public.inscriptions set presence_validee = true, points_gagnes = v_points where id = v_inscription.id;
  return v_points;
end;
$$;

revoke execute on function public.valider_presence_groupe(uuid, text, integer) from public, anon;
grant execute on function public.valider_presence_groupe(uuid, text, integer) to authenticated;

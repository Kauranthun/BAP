-- US-C07 : le citoyen inscrit saisit le code de présence — le jour J uniquement (Europe/Paris), une seule fois.
-- Le code n'est jamais lu par le client : la comparaison se fait ici (security definer).

-- Vrai si l'instant donné tombe aujourd'hui, heure de Paris.
create function public.est_jour_j(p_date timestamptz)
returns boolean
language sql stable set search_path = ''
as $$
  select (p_date at time zone 'Europe/Paris')::date = (now() at time zone 'Europe/Paris')::date
$$;

create function public.valider_presence(p_action_id uuid, p_code text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_inscription public.inscriptions%rowtype;
  v_action public.actions%rowtype;
begin
  -- La présence d'un groupe (nombre de présents) relève de US-G03.
  if public.mon_role() is distinct from 'citoyen' then
    raise exception 'validation_reservee_citoyens' using errcode = 'BAP06';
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

  update public.inscriptions set presence_validee = true where id = v_inscription.id;
end;
$$;

revoke execute on function public.valider_presence(uuid, text) from public, anon;
grant execute on function public.valider_presence(uuid, text) to authenticated;

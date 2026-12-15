-- US-C05 : inscription en un clic, dans la limite des places.

-- Contrôle atomique des places : on verrouille la ligne de l'action, puis on vérifie
-- que la somme des participants ne dépasse pas nb_places. Vaut aussi pour les groupes (N places).
create function public.verifier_places()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_places integer;
  v_inscrits integer;
begin
  select a.nb_places into v_places from public.actions a where a.id = new.action_id for update;
  if not found then
    raise exception 'action_introuvable' using errcode = 'P0002';
  end if;

  select coalesce(sum(i.nb_participants), 0)::integer into v_inscrits
  from public.inscriptions i
  where i.action_id = new.action_id and i.id <> new.id;

  if v_inscrits + new.nb_participants > v_places then
    raise exception 'places_insuffisantes'
      using errcode = 'BAP01',
            detail = format('%s place(s) restante(s), %s demandée(s)', v_places - v_inscrits, new.nb_participants);
  end if;
  return new;
end;
$$;

revoke execute on function public.verifier_places() from public, anon, authenticated;

create trigger inscriptions_verifier_places
  before insert or update of nb_participants on public.inscriptions
  for each row execute function public.verifier_places();

-- On ne s'inscrit qu'à une action à venir.
drop policy inscriptions_insert on public.inscriptions;
create policy inscriptions_insert on public.inscriptions
  for insert to authenticated
  with check (
    profil_id = auth.uid()
    and (
      (public.mon_role() = 'citoyen' and nb_participants = 1)
      or public.mon_role() = 'groupe'
    )
    and exists (select 1 from public.actions a where a.id = action_id and a.date > now())
  );

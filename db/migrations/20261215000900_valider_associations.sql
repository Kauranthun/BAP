-- US-ADM01 : l'administrateur BAP valide les comptes associations.
-- association_validee n'est toujours pas modifiable directement : seule cette fonction, réservée à l'admin, la change.
-- Une association non validée ne peut pas publier (policy actions_insert, TECH-02).
create function public.valider_association(p_profil_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.mon_role() is distinct from 'admin' then
    raise exception 'reserve_admin' using errcode = '42501';
  end if;
  update public.profils set association_validee = true
  where id = p_profil_id and role = 'association';
  if not found then
    raise exception 'association_introuvable' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.valider_association(uuid) from public, anon;
grant execute on function public.valider_association(uuid) to authenticated;

-- US-A03 : code de présence unique par action, communiqué par l'association le jour J.
-- Généré automatiquement à la création de l'action ; jamais lisible par les participants
-- (la colonne code_presence reste exclue des droits de lecture, voir TECH-02).

-- 6 caractères tirés au hasard (pgcrypto) dans un alphabet sans caractères ambigus (pas de 0/O, 1/I/L).
create function public.generer_code_presence()
returns text
language plpgsql volatile security definer set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  octets bytea;
  code text;
begin
  loop
    octets := extensions.gen_random_bytes(6);
    code := '';
    for i in 0..5 loop
      code := code || substr(alphabet, 1 + get_byte(octets, i) % length(alphabet), 1);
    end loop;
    exit when not exists (select 1 from public.actions a where a.code_presence = code);
  end loop;
  return code;
end;
$$;

create function public.attribuer_code_presence()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.code_presence := public.generer_code_presence();
  return new;
end;
$$;

-- Toujours attribué par la base : le client ne peut pas choisir le code (pas de droit insert/update sur la colonne).
create trigger actions_code_presence
  before insert on public.actions
  for each row execute function public.attribuer_code_presence();

-- Actions déjà présentes (par sécurité : la migration précède normalement les données de démo).
update public.actions set code_presence = public.generer_code_presence() where code_presence is null;
alter table public.actions alter column code_presence set not null;

-- Lecture du code : uniquement l'association propriétaire de l'action (null pour tout autre compte).
create function public.code_presence(p_action_id uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select a.code_presence from public.actions a
  where a.id = p_action_id and a.association_id = auth.uid()
$$;

revoke execute on function public.generer_code_presence() from public, anon, authenticated;
revoke execute on function public.attribuer_code_presence() from public, anon, authenticated;
revoke execute on function public.code_presence(uuid) from public, anon;
grant execute on function public.code_presence(uuid) to authenticated;

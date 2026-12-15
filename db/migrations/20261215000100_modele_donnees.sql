-- TECH-02 : modèle de données BAP (profils, actions, inscriptions, signalements)
-- Exécutée automatiquement au premier lancement de l'app (base PGlite locale), après db/auth-local.sql.
-- RLS activée sur TOUTES les tables ; les droits sont donnés colonne par colonne.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.role_profil as enum ('citoyen', 'association', 'groupe', 'admin');
create type public.type_structure as enum ('ecole', 'entreprise');
create type public.niveau_pollution as enum ('faible', 'moyen', 'fort');
create type public.statut_signalement as enum ('nouveau', 'traite');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  nom text not null check (char_length(trim(nom)) between 2 and 80),
  role public.role_profil not null default 'citoyen',
  type_structure public.type_structure,
  nom_referent text check (nom_referent is null or char_length(trim(nom_referent)) between 2 and 80),
  association_validee boolean not null default false,
  cree_le timestamptz not null default now(),
  -- Un groupe a toujours un type et un référent ; les autres rôles n'ont pas de type.
  constraint profils_groupe_complet check (
    (role = 'groupe' and type_structure is not null and nom_referent is not null)
    or (role <> 'groupe' and type_structure is null)
  )
);

create table public.actions (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references public.profils (id) on delete cascade,
  titre text not null check (char_length(trim(titre)) between 3 and 120),
  date timestamptz not null, -- date et heure de début (stockées en UTC, affichées en Europe/Paris)
  lieu text not null check (char_length(trim(lieu)) between 2 and 120),
  point_rdv text not null check (char_length(trim(point_rdv)) between 2 and 200),
  materiel text not null default '',
  nb_places integer not null check (nb_places between 1 and 500),
  code_presence text unique,
  cree_le timestamptz not null default now()
);
create index actions_date_idx on public.actions (date);
create index actions_association_idx on public.actions (association_id);

create table public.inscriptions (
  id uuid primary key default gen_random_uuid(),
  profil_id uuid not null references public.profils (id) on delete cascade,
  action_id uuid not null references public.actions (id) on delete cascade,
  nb_participants integer not null default 1 check (nb_participants between 1 and 500),
  presence_validee boolean not null default false,
  points_gagnes integer not null default 0 check (points_gagnes >= 0),
  cree_le timestamptz not null default now(),
  constraint inscriptions_unique unique (profil_id, action_id)
);
create index inscriptions_action_idx on public.inscriptions (action_id);

create table public.signalements (
  id uuid primary key default gen_random_uuid(),
  auteur_id uuid not null references public.profils (id) on delete cascade,
  lieu text not null check (char_length(trim(lieu)) between 2 and 120),
  description text not null check (char_length(trim(description)) between 5 and 1000),
  niveau_pollution public.niveau_pollution not null,
  date timestamptz not null default now(),
  statut public.statut_signalement not null default 'nouveau'
);
create index signalements_date_idx on public.signalements (date desc);

-- ---------------------------------------------------------------------------
-- Fonctions utilitaires (security definer : lisent le profil sans boucle RLS)
-- ---------------------------------------------------------------------------
create function public.mon_role()
returns public.role_profil
language sql stable security definer set search_path = ''
as $$
  select role from public.profils where id = auth.uid()
$$;

create function public.est_association_validee()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select role = 'association' and association_validee from public.profils where id = auth.uid()),
    false
  )
$$;

-- ---------------------------------------------------------------------------
-- Création automatique du profil à l'inscription (auth locale, db/auth-local.sql)
-- Le rôle vient des métadonnées d'inscription ; « admin » n'est JAMAIS accepté.
-- ---------------------------------------------------------------------------
create function public.creer_profil()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  r public.role_profil;
begin
  r := case meta ->> 'role'
         when 'association' then 'association'::public.role_profil
         when 'groupe' then 'groupe'::public.role_profil
         else 'citoyen'::public.role_profil
       end;

  insert into public.profils (id, nom, role, type_structure, nom_referent)
  values (
    new.id,
    coalesce(nullif(trim(meta ->> 'nom'), ''), 'Bénévole'),
    r,
    case when r = 'groupe' then (meta ->> 'type_structure')::public.type_structure end,
    case when r = 'groupe' then nullif(trim(meta ->> 'nom_referent'), '') end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.creer_profil();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profils enable row level security;
alter table public.actions enable row level security;
alter table public.inscriptions enable row level security;
alter table public.signalements enable row level security;

-- Le schéma public donne par défaut tous les droits (comme Supabase) à anon/authenticated : on repart de zéro.
revoke all on public.profils, public.actions, public.inscriptions, public.signalements from anon, authenticated;
revoke execute on function public.creer_profil() from public, anon, authenticated;

-- profils : chacun lit et modifie le sien (nom, référent) ; l'admin lit tout.
-- Le rôle et association_validee ne sont pas modifiables par le client.
grant select on public.profils to authenticated;
grant update (nom, nom_referent) on public.profils to authenticated;

create policy profils_select on public.profils
  for select to authenticated
  using (id = auth.uid() or public.mon_role() = 'admin');

create policy profils_update_soi on public.profils
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- actions : lisibles par tout utilisateur connecté, SAUF la colonne code_presence.
-- Publication réservée à une association validée, pour son propre compte.
grant select (id, association_id, titre, date, lieu, point_rdv, materiel, nb_places, cree_le)
  on public.actions to authenticated;
grant insert (association_id, titre, date, lieu, point_rdv, materiel, nb_places)
  on public.actions to authenticated;

create policy actions_select on public.actions
  for select to authenticated
  using (true);

create policy actions_insert on public.actions
  for insert to authenticated
  with check (association_id = auth.uid() and public.est_association_validee());

-- inscriptions : l'inscrit voit les siennes, l'association celles de ses actions, l'admin tout.
-- presence_validee et points_gagnes ne sont jamais écrits par le client.
grant select, delete on public.inscriptions to authenticated;
grant insert (profil_id, action_id, nb_participants) on public.inscriptions to authenticated;

create policy inscriptions_select on public.inscriptions
  for select to authenticated
  using (
    profil_id = auth.uid()
    or exists (select 1 from public.actions a where a.id = action_id and a.association_id = auth.uid())
    or public.mon_role() = 'admin'
  );

create policy inscriptions_insert on public.inscriptions
  for insert to authenticated
  with check (
    profil_id = auth.uid()
    and (
      (public.mon_role() = 'citoyen' and nb_participants = 1)
      or public.mon_role() = 'groupe'
    )
  );

create policy inscriptions_delete on public.inscriptions
  for delete to authenticated
  using (profil_id = auth.uid() and not presence_validee);

-- signalements : tout connecté signale en son nom ; l'auteur voit les siens ;
-- associations et admin voient tout et changent le statut.
grant select on public.signalements to authenticated;
grant insert (auteur_id, lieu, description, niveau_pollution) on public.signalements to authenticated;
grant update (statut) on public.signalements to authenticated;

create policy signalements_select on public.signalements
  for select to authenticated
  using (auteur_id = auth.uid() or public.mon_role() in ('association', 'admin'));

create policy signalements_insert on public.signalements
  for insert to authenticated
  with check (auteur_id = auth.uid());

create policy signalements_update on public.signalements
  for update to authenticated
  using (public.mon_role() in ('association', 'admin'))
  with check (public.mon_role() in ('association', 'admin'));

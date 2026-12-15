-- Authentification locale du PoC (remplace Supabase Auth).
-- Exécuté AVANT les migrations, dans le navigateur (PGlite) comme dans les tests.
-- Reproduit ce dont les migrations ont besoin : rôles anon/authenticated, schéma auth,
-- table auth.users, fonction auth.uid(), droits par défaut du schéma public.

create role anon nologin;
create role authenticated nologin;
create schema auth;
create schema extensions;
create extension pgcrypto with schema extensions;

create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  encrypted_password text,
  raw_user_meta_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Utilisateur courant : posé par l'application au début de chaque requête (set_config local).
create function auth.uid() returns uuid language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;

-- Création de compte : email unique (insensible à la casse), mot de passe robuste, haché en bcrypt.
-- Le trigger public.creer_profil (migration TECH-02) crée ensuite le profil.
create function auth.creer_utilisateur(p_email text, p_mot_de_passe text, p_meta jsonb)
returns uuid
language plpgsql
as $$
declare
  v_id uuid;
begin
  if char_length(p_mot_de_passe) < 12
     or p_mot_de_passe !~ '[a-z]' or p_mot_de_passe !~ '[A-Z]' or p_mot_de_passe !~ '[0-9]' then
    raise exception 'mot_de_passe_faible' using errcode = '22023';
  end if;
  insert into auth.users (email, encrypted_password, raw_user_meta_data)
  values (lower(trim(p_email)), extensions.crypt(p_mot_de_passe, extensions.gen_salt('bf')), coalesce(p_meta, '{}'::jsonb))
  returning id into v_id;
  return v_id;
end;
$$;

-- Connexion : renvoie l'id si l'email et le mot de passe correspondent, sinon null.
create function auth.verifier_identifiants(p_email text, p_mot_de_passe text)
returns uuid
language sql stable
as $$
  select id from auth.users
  where email = lower(trim(p_email))
    and encrypted_password = extensions.crypt(p_mot_de_passe, encrypted_password)
$$;

grant usage on schema public, auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
-- Création de compte et connexion : réservées à la couche « serveur » de l'app, jamais en SQL client.
revoke all on function auth.creer_utilisateur(text, text, jsonb) from public;
revoke all on function auth.verifier_identifiants(text, text) from public;

-- Comme Supabase : tout nouvel objet du schéma public est ouvert à anon/authenticated ;
-- les migrations retirent ensuite ces droits table par table.
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;

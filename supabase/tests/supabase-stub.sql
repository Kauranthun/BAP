-- Simulation minimale de l'environnement Supabase pour les tests (PGlite).
-- Reproduit : rôles anon/authenticated, schéma auth, auth.uid(), droits par défaut du schéma public.
-- NE PAS exécuter sur le vrai projet Supabase.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create schema extensions;

create table auth.users (
  instance_id uuid,
  id uuid primary key,
  aud text,
  role text,
  email text unique,
  encrypted_password text,
  email_confirmed_at timestamptz,
  raw_app_meta_data jsonb,
  raw_user_meta_data jsonb,
  created_at timestamptz,
  updated_at timestamptz,
  confirmation_token text,
  email_change text,
  email_change_token_new text,
  recovery_token text,
  email_change_token_current text,
  phone_change text,
  phone_change_token text,
  reauthentication_token text
);

create table auth.identities (
  id uuid primary key,
  user_id uuid references auth.users (id) on delete cascade,
  provider_id text,
  identity_data jsonb,
  provider text,
  last_sign_in_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz
);

create function auth.uid() returns uuid language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;

create function extensions.gen_salt(text) returns text language sql as $$ select 'sel' $$;
create function extensions.crypt(text, text) returns text language sql as $$ select md5($1 || $2) $$;

grant usage on schema public, auth, extensions to anon, authenticated;
grant execute on all functions in schema auth to anon, authenticated;
-- Comme Supabase : tout nouvel objet du schéma public est ouvert à anon/authenticated.
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;

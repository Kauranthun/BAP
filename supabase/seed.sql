-- TECH-05 : données de démo BAP (fictives).
-- 2 associations validées + 5 actions à venir (Plouzané, Moulin Blanc, Plougastel-Daoulas).
-- À exécuter dans Supabase > SQL Editor APRÈS la migration. Rejouable sans créer de doublon.
-- Les dates sont calculées à partir du jour d'exécution : relancer le script ne décale pas les actions existantes.
--
-- Comptes de démo (mot de passe : RadeDeBrest29) — à supprimer avant toute mise en production :
--   rade-propre@example.org     (association « Rade Propre »)
--   mains-bleues@example.org    (association « Les Mains Bleues d'Iroise »)

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
values
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated',
   'rade-propre@example.org', extensions.crypt('RadeDeBrest29', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"nom":"Rade Propre","role":"association"}', now(), now(),
   '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated',
   'mains-bleues@example.org', extensions.crypt('RadeDeBrest29', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"nom":"Les Mains Bleues d''Iroise","role":"association"}', now(), now(),
   '', '', '', '', '', '', '', '')
on conflict (id) do nothing;

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users u
where u.id in ('a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002')
  and not exists (select 1 from auth.identities i where i.user_id = u.id and i.provider = 'email');

-- Le trigger a créé les profils « association » non validés : on les valide.
update public.profils
set association_validee = true
where id in ('a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002');

-- 5 actions fictives ; heure locale Europe/Paris convertie en timestamptz.
insert into public.actions (id, association_id, titre, date, lieu, point_rdv, materiel, nb_places)
values
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001',
   'Nettoyage de la plage du Minou',
   ((current_date + 3) + time '09:30') at time zone 'Europe/Paris',
   'Plouzané', 'Parking du phare du Minou', 'Gants et sacs fournis. Prévoir bottes et gourde.', 20),
  ('b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002',
   'Ramassage sur la plage du Moulin Blanc',
   ((current_date + 6) + time '14:00') at time zone 'Europe/Paris',
   'Brest — Moulin Blanc', 'Entrée de la plage, côté Océanopolis', 'Gants, sacs et pinces fournis.', 30),
  ('b0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001',
   'Grève de Kerdéniel : laisse de mer',
   ((current_date + 10) + time '10:00') at time zone 'Europe/Paris',
   'Plougastel-Daoulas', 'Parking de la pointe de Kerdéniel', 'Prévoir gants de jardin et chaussures fermées.', 15),
  ('b0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000002',
   'Port de plaisance du Moulin Blanc : déchets flottants',
   ((current_date + 14) + time '09:00') at time zone 'Europe/Paris',
   'Brest — Moulin Blanc', 'Capitainerie du port du Moulin Blanc', 'Épuisettes et sacs fournis. Gilet conseillé.', 12),
  ('b0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000001',
   'Anse du Dellec en famille',
   ((current_date + 21) + time '14:30') at time zone 'Europe/Paris',
   'Plouzané', 'Parking de l''anse du Dellec', 'Gants enfants disponibles. Goûter offert.', 25)
on conflict (id) do nothing;

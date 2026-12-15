-- TECH-05 : données de démo BAP (fictives), chargées automatiquement au premier lancement.
-- 2 associations validées + 5 actions à venir (Plouzané, Moulin Blanc, Plougastel-Daoulas)
-- + 1 compte administrateur pour la démo. Rejouable sans créer de doublon.
-- Les dates sont calculées à partir du jour où la base locale est créée.
--
-- Comptes de démo (mot de passe : RadeDeBrest29) :
--   rade-propre@example.org     association « Rade Propre »
--   mains-bleues@example.org    association « Les Mains Bleues d'Iroise »
--   admin@example.org           administrateur BAP

insert into auth.users (id, email, encrypted_password, raw_user_meta_data)
values
  ('a0000000-0000-4000-8000-000000000001', 'rade-propre@example.org',
   extensions.crypt('RadeDeBrest29', extensions.gen_salt('bf')), '{"nom":"Rade Propre","role":"association"}'),
  ('a0000000-0000-4000-8000-000000000002', 'mains-bleues@example.org',
   extensions.crypt('RadeDeBrest29', extensions.gen_salt('bf')), '{"nom":"Les Mains Bleues d''Iroise","role":"association"}'),
  ('a0000000-0000-4000-8000-000000000009', 'admin@example.org',
   extensions.crypt('RadeDeBrest29', extensions.gen_salt('bf')), '{"nom":"Admin BAP"}')
on conflict (id) do nothing;

-- Le trigger a créé des profils non validés : on valide les associations et on promeut l'admin.
update public.profils
set association_validee = true
where id in ('a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002');

update public.profils set role = 'admin' where id = 'a0000000-0000-4000-8000-000000000009';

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

// Requêtes SQL partagées entre l'application (src/lib/api.ts) et les tests (db/tests).
// Elles s'exécutent toujours au nom de l'utilisateur connecté (RLS active).

/** US-A01 : publier une action. $1 association, $2 titre, $3 date (AAAA-MM-JJ), $4 heure (HH:MM, heure de Paris),
 *  $5 lieu, $6 point_rdv, $7 materiel, $8 nb_places. Aucune ligne renvoyée si la date est passée. */
export const SQL_CREER_ACTION = `
  insert into public.actions (association_id, titre, date, lieu, point_rdv, materiel, nb_places)
  select $1, $2, d.debut, $5, $6, $7, $8
  from (select ($3::date + $4::time) at time zone 'Europe/Paris' as debut) d
  where d.debut > now()
  returning id`

/** US-C04 : détail d'une action (passée ou à venir), sans code de présence, avec MON inscription éventuelle.
 *  $1 action. */
export const SQL_DETAIL_ACTION = `
  select a.id, a.association_id, a.titre, a.date, a.lieu, a.point_rdv, a.materiel, a.nb_places,
         public.places_restantes(a.id) as places_restantes,
         a.date < now() as terminee,
         public.est_jour_j(a.date) as jour_j,
         i.id as mon_inscription_id,
         i.nb_participants as mes_participants,
         coalesce(i.presence_validee, false) as ma_presence_validee,
         coalesce(i.points_gagnes, 0) as mes_points
  from public.actions a
  left join public.inscriptions i on i.action_id = a.id and i.profil_id = auth.uid()
  where a.id = $1`

/** US-C05 / US-G02 : m'inscrire à une action. $1 moi, $2 action, $3 nombre de participants (1 pour un citoyen). */
export const SQL_INSCRIRE = `
  insert into public.inscriptions (profil_id, action_id, nb_participants)
  values ($1, $2, $3)
  returning id`

/** US-C27 / US-C02 : mes inscriptions, par date d'action. $1 moi (la RLS refuse de toute façon celles des autres). */
export const SQL_MES_INSCRIPTIONS = `
  select i.id, i.nb_participants, i.presence_validee, i.points_gagnes,
         a.id as action_id, a.titre, a.date, a.lieu, a.date < now() as terminee,
         public.est_jour_j(a.date) as jour_j
  from public.inscriptions i
  join public.actions a on a.id = i.action_id
  where i.profil_id = $1
  order by a.date`

/** US-C06 : me désinscrire. $1 inscription, $2 moi. Aucune ligne renvoyée si refusé (RLS). */
export const SQL_DESINSCRIRE = `
  delete from public.inscriptions
  where id = $1 and profil_id = $2
  returning action_id`

/** US-A02 : inscrits d'une de MES actions (association). $1 action. Vide si l'action n'est pas à moi. */
export const SQL_INSCRITS_ACTION = `
  select inscription_id, nom, role, type_structure, nom_referent, nb_participants, presence_validee
  from public.inscrits_action($1)`

/** US-A03 : code de présence d'une de MES actions (association). $1 action. null si l'action n'est pas à moi. */
export const SQL_CODE_PRESENCE = `select public.code_presence($1) as code`

/** US-C07 : valider MA présence avec le code donné par l'association. $1 action, $2 code saisi.
 *  Erreurs : BAP02 pas inscrit, BAP03 pas le jour J, BAP04 code faux, BAP05 déjà validée, BAP06 pas citoyen. */
export const SQL_VALIDER_PRESENCE = `select public.valider_presence($1, $2)`

/** US-ADM01 : l'admin valide un compte association. $1 profil de l'association. */
export const SQL_VALIDER_ASSOCIATION = `select public.valider_association($1)`

/** TECH-03 / US-ADM01 : comptes associations, en attente d'abord (l'admin seul voit tous les profils). */
export const SQL_LISTER_ASSOCIATIONS = `
  select id, nom, association_validee from public.profils
  where role = 'association'
  order by association_validee, nom`

/** US-G03 : le groupe valide sa présence. $1 action, $2 code, $3 nombre de présents. Renvoie les points crédités
 *  (10 × présents, plafonné aux inscrits). Erreurs : BAP02/03/04/05 comme US-C07, BAP06 pas groupe, BAP07 présents < 1. */
export const SQL_VALIDER_PRESENCE_GROUPE = `select public.valider_presence_groupe($1, $2, $3) as points`

/** US-C28 : signaler une zone de déchets en mon nom. $1 moi, $2 lieu, $3 description, $4 niveau. */
export const SQL_SIGNALER = `
  insert into public.signalements (auteur_id, lieu, description, niveau_pollution)
  values ($1, $2, $3, $4)
  returning id`

/** US-C28 : MES signalements, du plus récent au plus ancien. $1 moi. */
export const SQL_MES_SIGNALEMENTS = `
  select id, lieu, description, niveau_pollution, date, statut
  from public.signalements
  where auteur_id = $1
  order by date desc`

/** US-A06 : tous les signalements, du plus récent au plus ancien (associations et admin ; vide pour les autres). */
export const SQL_SIGNALEMENTS = `
  select id, lieu, description, niveau_pollution, date, statut
  from public.signalements
  order by date desc`

/** US-A06 : marquer un signalement « traité ». $1 signalement. Aucune ligne si refusé (RLS). */
export const SQL_MARQUER_TRAITE = `
  update public.signalements set statut = 'traite'
  where id = $1
  returning id`

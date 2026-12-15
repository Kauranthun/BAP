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

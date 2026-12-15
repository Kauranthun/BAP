# TECH-02 — Modèle de données

**Critère d'acceptation :** les 4 tables existent, RLS active.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, fichier `supabase/tests/TECH-02.test.ts`)
Exécutés sur PostgreSQL embarqué (PGlite) avec une simulation de Supabase Auth :
- [x] 4 tables `profils`, `actions`, `inscriptions`, `signalements`, RLS activée sur chacune
- [x] Le profil est créé automatiquement à l'inscription ; rôle « admin » impossible à s'attribuer
- [x] Un groupe sans type ni référent est refusé ; contrainte unique (profil_id, action_id)
- [x] Anonyme : aucune lecture possible
- [x] Citoyen : lit son seul profil, ne change ni son rôle ni sa validation, ne lit jamais `code_presence`
- [x] Citoyen : ne publie pas d'action, ne s'attribue pas de points, ne s'inscrit pas pour un autre, nb_participants = 1
- [x] Association : voit les inscriptions de ses actions, traite les signalements

## Checklist manuelle sur le vrai projet Supabase
- [ ] SQL Editor : exécuter `supabase/migrations/20261215000100_modele_donnees.sql` sans erreur
- [ ] Table Editor : les 4 tables apparaissent avec le badge « RLS enabled »
- [ ] Advisors > Security : aucune alerte « RLS disabled »
- [ ] Créer un compte de test (Authentication > Add user) : une ligne apparaît dans `profils` avec le rôle `citoyen`

## RLS par rôle
| Table | anon | citoyen / groupe | association | admin |
|---|---|---|---|---|
| profils | — | le sien (lecture, nom/référent modifiables) | le sien | lecture de tous |
| actions | — | lecture (sans code_presence) | lecture + publication si validée | lecture |
| inscriptions | — | les siennes (créer, annuler) | celles de ses actions | toutes |
| signalements | — | créer, lire les siens | lire tout, statut | lire tout, statut |

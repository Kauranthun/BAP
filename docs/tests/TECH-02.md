# TECH-02 — Modèle de données

**Critère d'acceptation :** les 4 tables existent, RLS active.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/TECH-02.test.ts`)
Exécutés sur la même base que l'app (PGlite) avec l'authentification locale :
- [x] 4 tables `profils`, `actions`, `inscriptions`, `signalements`, RLS activée sur chacune
- [x] Le profil est créé automatiquement à l'inscription ; rôle « admin » impossible à s'attribuer
- [x] Un groupe sans type ni référent est refusé ; contrainte unique (profil_id, action_id)
- [x] Anonyme : aucune lecture possible
- [x] Citoyen : lit son seul profil, ne change ni son rôle ni sa validation, ne lit jamais `code_presence`
- [x] Citoyen : ne publie pas d'action, ne s'attribue pas de points, ne s'inscrit pas pour un autre, nb_participants = 1
- [x] Association : voit les inscriptions de ses actions, traite les signalements

## Checklist manuelle (console du navigateur, `npm run dev`)
- [ ] `await bapSql("select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'")` → 4 tables, `relrowsecurity = true`
- [ ] Créer un compte via l'app, puis `await bapSql('select nom, role, association_validee from profils')` → la ligne apparaît avec `citoyen`

## RLS par rôle
| Table | anon | citoyen / groupe | association | admin |
|---|---|---|---|---|
| profils | — | le sien (lecture, nom/référent modifiables) | le sien | lecture de tous |
| actions | — | lecture (sans code_presence) | lecture + publication si validée | lecture |
| inscriptions | — | les siennes (créer, annuler) | celles de ses actions | toutes |
| signalements | — | créer, lire les siens | lire tout, statut | lire tout, statut |

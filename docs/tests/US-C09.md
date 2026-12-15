# US-C09 — Voir son niveau

**Critère d'acceptation :** niveau et progression affichés.
**Barème (TECH-04, à confirmer par le PO) :** niveau = 1 + partie entière(total / 50).
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `db/tests/US-C09.test.ts` : niveau affiché = niveau calculé par la base, pour 0 à 300 points
- [x] Progression : 10 pts → niveau 1, 10/50 (20 %) ; 50 pts → niveau 2, 0/50 ; 140 pts → niveau 3, 40/50 (80 %)

## Checklist manuelle (390 px)
- [ ] Citoyen neuf → « Profil » : badge « Niveau 1 », barre vide, « 0 / 50 · encore 50 points avant le niveau 2 »
- [ ] Après 2 présences validées (voir US-C07) : « Niveau 1 », barre à 40 %, « 20 / 50 · encore 30 points avant le niveau 2 »
- [ ] Console (simuler 5 participations validées pour CE compte, email à adapter) : `await bapSql("update inscriptions set presence_validee = true where profil_id = (select id from auth.users where email = 'moi@test.fr')")` sur un compte ayant 5 inscriptions → recharger : « Niveau 2 », « 0 / 50 »
- [ ] La barre est lue par un lecteur d'écran (« Progression vers le niveau 2 », valeur 20 sur 50)
- [ ] Badge, barre et texte tiennent à 390 px sans défilement horizontal

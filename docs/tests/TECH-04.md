# TECH-04 — Barème points et niveaux

**Critère d'acceptation :** points crédités automatiquement après validation.
**Barème (à faire confirmer par le PO) :** 10 points par participation validée ; niveau = 1 + partie entière(total / 50).
**Statut :** à valider par le PO (barème compris)

## Tests automatisés (`npm test`)
- [x] `db/tests/TECH-04.test.ts` : 0 point avant validation ; +10 dès la validation du code (crédit fait par la base) ; 3 participations = 30 points
- [x] Le client ne peut ni modifier ni insérer `points_gagnes` (droits par colonne)
- [x] Niveau en base : 0 → 1, 49 → 1, 50 → 2, 99 → 2, 100 → 3, 120 → 3 ; présence remise à « non validée » → points retirés
- [x] `src/lib/points.test.ts` : même calcul du niveau côté écran, progression (70 pts → niveau 2, 20/50, 30 restants)

## Checklist manuelle (390 px)
- [ ] Citoyen neuf : « Profil » → Mes points = 0
- [ ] Valider sa présence à une action du jour (voir US-C07) → bandeau « ✓ Présence validée · +10 points »
- [ ] « Profil » → Mes points = 10 ; « Inscriptions » → « Présence validée · +10 pts »
- [ ] Console : `await bapSql("select nom, points_gagnes from inscriptions join profils on profils.id = profil_id")` → 10 pour l'inscrit validé, 0 pour les autres
- [ ] Console : `await bapSql("select public.niveau(49), public.niveau(50), public.niveau(120)")` → 1, 2, 3
- [ ] **PO** : confirmer le barème (10 points, paliers de 50)

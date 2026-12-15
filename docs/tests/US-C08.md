# US-C08 — Voir ses points et son total

**Critère d'acceptation :** historique et total sur le profil.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `db/tests/US-C08.test.ts` : historique = participations validées, la plus récente d'abord ; total = 20 pour 2 participations
- [x] Un autre citoyen ne voit ni l'historique ni les points (RLS)
- [x] `src/lib/points.test.ts` : filtre et tri de l'historique ; vide sans participation validée

## Checklist manuelle (390 px)
- [ ] Citoyen neuf → « Profil » : Mes points 0, « 0 participation validée », message « Aucun point pour l'instant… »
- [ ] Valider sa présence à 2 actions du jour (voir US-C07 : association → action aujourd'hui, heure à venir → code)
- [ ] « Profil » : Mes points 20, « 2 participations validées », historique avec les 2 actions (titre, date, « +10 pts »), la plus récente en premier
- [ ] Une inscription sans présence validée n'apparaît pas dans l'historique
- [ ] Toucher une ligne de l'historique → détail de l'action
- [ ] Titres longs : retour à la ligne, pas de défilement horizontal

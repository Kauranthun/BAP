# US-G02 — Inscrire un groupe avec N participants

**Critère d'acceptation :** N places réservées ; refus si insuffisant.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `db/tests/US-G02.test.ts` : un groupe de 12 sur 20 places → 8 restantes ; 9 de plus refusés (code `BAP01`), rien réservé
- [x] Un groupe peut prendre exactement les places restantes ; l'association voit chaque groupe avec son nombre
- [x] La désinscription du groupe libère ses N places ; 0 participant refusé ; une association ne peut pas s'inscrire
- [x] `src/lib/participants.test.ts` : saisie vide, décimale, négative, 0 ou supérieure aux places refusée avec message

## Checklist manuelle (390 px)
- [ ] Créer un compte « École / entreprise » (ex. Collège, référent Mme Kerbrat)
- [ ] Ouvrir « Grève de Kerdéniel » (15 places) → champ « Nombre de participants » (aide : « jamais les noms. 15 au maximum »)
- [ ] Saisir 16 → « Il ne reste que 15 places : réduisez le nombre de participants. » ; saisir 0 → « Il faut au moins 1 participant. »
- [ ] Saisir 12 → « Groupe inscrit : 12 places réservées. », « ✓ Vous êtes inscrit (12 participants) », 3 places restantes sur 15
- [ ] Onglet « Inscriptions » : la ligne indique « 12 participants »
- [ ] Un 2ᵉ groupe ne peut pas réserver 4 places (3 restantes) ; il peut en réserver 3 → l'action est « Complet »
- [ ] Association `rade-propre@example.org` → l'action → les groupes apparaissent avec leur nombre de personnes
- [ ] Le groupe se désinscrit → les 12 places sont libérées
- [ ] Aucun nom d'élève n'est demandé nulle part

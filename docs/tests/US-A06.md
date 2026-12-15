# US-A06 — Consulter les signalements

**Critère d'acceptation :** liste par date ; marquer « traité ».
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-A06.test.ts`)
- [x] L'association voit tous les signalements, du plus récent au plus ancien, sans l'identité de l'auteur
- [x] L'association marque « traité » ; l'auteur voit le nouveau statut dans « Mes signalements »
- [x] Un citoyen ne voit que les siens et ne peut pas marquer « traité » ; l'association ne modifie que le statut (ni texte, ni suppression)
- [x] L'admin voit la liste ; visiteur refusé ; onglet « Signalements » réservé aux associations (`roles.test.ts`)

## Checklist manuelle (390 px)
- [ ] Citoyen : faire 2 signalements (US-C28), à quelques minutes d'intervalle
- [ ] `rade-propre@example.org` → onglet « Signalements » : « 2 signalements · 2 à traiter », le plus récent en premier
- [ ] Chaque carte : lieu, niveau (badge couleur), date et heure, description, bouton « Marquer « traité » »
- [ ] Marquer le premier → « ✓ Traité », carte grisée, compteur « 1 à traiter »
- [ ] Le citoyen auteur → « Signaler » → « Mes signalements » : badge « Traité »
- [ ] Onglet actif correct sur « Mes actions » et sur « Signalements »
- [ ] Citoyen ou groupe qui tape `/signalements` → renvoyé vers son écran

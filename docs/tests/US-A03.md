# US-A03 — Obtenir un code de présence

**Critère d'acceptation :** code unique par action.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-A03.test.ts`)
- [x] Chaque action (démo ou nouvelle) reçoit automatiquement un code de 6 caractères, sans 0/O ni 1/I/L
- [x] Unicité : contrainte en base (doublon refusé) et 200 codes générés tous différents
- [x] Seule l'association propriétaire obtient le code ; autre association, citoyen et admin obtiennent rien ; visiteur refusé
- [x] La colonne `code_presence` reste illisible et non modifiable par le client ; une association ne peut pas imposer son code

## Checklist manuelle (390 px)
- [ ] `rade-propre@example.org` → « Mes actions » → « Nettoyage de la plage du Minou » : encadré « Code de présence » avec 6 caractères lisibles
- [ ] Une autre action de Rade Propre affiche un code différent
- [ ] Publier une nouvelle action → son écran affiche aussitôt un code
- [ ] Recharger la page : le code ne change pas
- [ ] `mains-bleues@example.org` ouvre l'URL de l'action du Minou → « n'appartient pas à votre association », pas de code
- [ ] Citoyen : le détail de l'action n'affiche jamais le code
- [ ] Console : `await bapSql("select titre, code_presence from actions")` → codes tous différents

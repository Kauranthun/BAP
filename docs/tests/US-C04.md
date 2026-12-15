# US-C04 — Détail d'une action

**Critère d'acceptation :** RDV, horaires, matériel affichés.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-C04.test.ts`)
- [x] Citoyen et groupe lisent titre, lieu, point de RDV, matériel, places, heure de début (09:30 heure de Paris)
- [x] Jamais de `code_presence` ; identifiant inconnu → rien ; visiteur anonyme refusé

## Checklist manuelle (390 px)
- [ ] Citoyen : `/actions` → toucher une carte → page de détail
- [ ] Le détail affiche : date, « Début à 09:30 », lieu, point de rendez-vous, matériel, « N places restantes sur M »
- [ ] Action sans matériel → « Aucun matériel particulier à prévoir. »
- [ ] « ← Toutes les actions » ramène à la liste
- [ ] URL inventée `/actions/123` → « Cette action n'existe pas ou plus. »
- [ ] Groupe : même détail
- [ ] Association / admin : `/actions/<id>` → redirection vers leur espace
- [ ] Textes longs (matériel) lisibles à 390 px sans défilement horizontal

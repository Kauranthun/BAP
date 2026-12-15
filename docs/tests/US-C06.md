# US-C06 — Se désinscrire

**Critère d'acceptation :** la place est libérée.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-C06.test.ts`)
- [x] Désinscription : places restantes 19 → 20 ; réinscription possible
- [x] Impossible de désinscrire quelqu'un d'autre (même en SQL direct)
- [x] Impossible après validation de la présence, ou une fois l'action passée

## Checklist manuelle (390 px)
- [ ] Citoyen inscrit à « Nettoyage de la plage du Minou » (19 places restantes)
- [ ] Détail → « Me désinscrire » → le bouton devient « Confirmer la désinscription » → toucher à nouveau
- [ ] Message « votre place est libérée », bouton « Je m'inscris » de retour, 20 places restantes
- [ ] Onglet « Inscriptions » : l'action n'y figure plus
- [ ] Action passée ou présence validée : pas de bouton « Me désinscrire »

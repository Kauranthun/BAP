# US-C05 — S'inscrire en un clic

**Critère d'acceptation :** places décrémentées ; refus si complet.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-C05.test.ts`)
- [x] Une inscription fait passer les places restantes de 2 à 1 ; le détail indique « inscrit » au seul inscrit
- [x] Double inscription refusée ; action complète refusée (places inchangées)
- [x] Groupe : demande de N places refusée si N > places restantes (contrôle commun avec US-G02)
- [x] Action passée refusée ; un citoyen ne réserve qu'une place

## Checklist manuelle (390 px)
- [ ] Citoyen : ouvrir le détail « Nettoyage de la plage du Minou » (20 places) → « Je m'inscris » (un seul clic)
- [ ] Message « Inscription confirmée », mention « ✓ Vous êtes inscrit », places : 19 restantes sur 20
- [ ] Retour à la liste : la carte affiche 19 places restantes
- [ ] Console : `await bapSql("update actions set nb_places = 1 where id = 'b0000000-0000-4000-8000-000000000002'")`, puis s'inscrire avec un 1ᵉʳ citoyen → OK ; avec un 2ᵉ citoyen → bouton « Complet » désactivé, carte « Complet »
- [ ] Une action terminée n'affiche pas de bouton d'inscription
- [ ] Compte groupe : champ « Nombre de participants » à la place du bouton « Je m'inscris » (voir US-G02)
- [ ] Bouton large et lisible à 390 px
- [ ] Juste après « Je m'inscris », le message de confirmation s'affiche avec le nombre de places déjà décrémenté

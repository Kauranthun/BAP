# US-A02 — Voir les inscrits

**Critère d'acceptation :** noms et nombre de participants, groupes compris.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-A02.test.ts`)
- [x] L'association voit, pour son action : « Camille » (1 pers.) et le groupe « Collège Victoire Daubié » (école, réf. Mme Kerbrat, 12 pers.)
- [x] Une autre association, un inscrit ou un visiteur anonyme ne voient pas la liste
- [x] L'association ne lit toujours pas directement la table `profils` des inscrits (seulement via la fonction)

## Checklist manuelle (390 px)
- [ ] Citoyen et groupe inscrits à « Nettoyage de la plage du Minou » (groupe : en attendant US-G02, console :
  `await bapSql("insert into inscriptions (profil_id, action_id, nb_participants) select id, 'b0000000-0000-4000-8000-000000000001', 12 from profils where role = 'groupe' limit 1")`)
- [ ] Se connecter `rade-propre@example.org` → « Mes actions » → « Nettoyage de la plage du Minou » → « Voir les inscrits »
- [ ] Compteurs : Participants 13 / 20, Inscriptions 2
- [ ] Liste : nom du citoyen « 1 pers. » ; nom du groupe « Groupe · École · réf. … » « 12 pers. »
- [ ] Action sans inscrit → « Personne n'est encore inscrit. »
- [ ] `mains-bleues@example.org` ouvre l'URL de cette action → « Cette action n'appartient pas à votre association. » (aucun inscrit montré)
- [ ] Passer d'une action à une autre : jamais les inscrits de l'action précédente
- [ ] Noms longs : retour à la ligne, pas de défilement horizontal à 390 px

# US-C03 — Liste des actions à venir

**Critère d'acceptation :** date, lieu, places restantes, triées par date.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `db/tests/US-C03.test.ts` : seules les actions futures, triées par date ; places restantes = nb_places − somme des participants (groupes compris) ; le citoyen voit le nombre sans voir qui est inscrit ; pas de `code_presence` ; refus pour un visiteur anonyme
- [x] `src/lib/places.test.ts` : « Complet », « 1 place restante », « N places restantes »

## Vérifié dans Chrome (base locale, iframe 390 px)
- [x] Cartes lisibles à 390 px, sans défilement horizontal ; badge vert / gris « Complet »

## Checklist manuelle (390 px)
- [ ] Connecté en citoyen, `/actions` affiche les 5 actions de démo, de la plus proche à la plus lointaine
- [ ] Chaque carte montre : date + heure (heure de Paris), titre, lieu, places restantes
- [ ] Console : `await bapSql("insert into inscriptions (profil_id, action_id, nb_participants) select id, 'b0000000-0000-4000-8000-000000000001', 5 from profils where role = 'association' limit 1")` → recharger : « Nettoyage de la plage du Minou » affiche 15 places restantes
- [ ] `await bapSql("update actions set nb_places = 5 where id = 'b0000000-0000-4000-8000-000000000001'")` → « Complet »
- [ ] `await bapSql("update actions set date = now() - interval '1 day' where id = 'b0000000-0000-4000-8000-000000000002'")` → l'action disparaît de la liste
- [ ] Connecté en groupe : même liste
- [ ] Déconnecté : `/actions` redirige vers la connexion

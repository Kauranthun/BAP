# US-C03 — Liste des actions à venir

**Critère d'acceptation :** date, lieu, places restantes, triées par date.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `supabase/tests/US-C03.test.ts` : seules les actions futures, triées par date ; places restantes = nb_places − somme des participants (groupes compris) ; le citoyen voit le nombre sans voir qui est inscrit ; pas de `code_presence` ; refus pour un visiteur anonyme
- [x] `src/lib/places.test.ts` : « Complet », « 1 place restante », « N places restantes »

## Vérification visuelle faite (faux backend local, iframe 390 px)
- [x] Cartes lisibles à 390 px, sans défilement horizontal ; badge vert / gris « Complet »

## Checklist manuelle (vrai projet Supabase, 390 px)
- [ ] Prérequis : migration `20261215000200_actions_a_venir.sql` + `seed.sql` exécutés
- [ ] Connecté en citoyen, `/actions` affiche les 5 actions de démo, de la plus proche à la plus lointaine
- [ ] Chaque carte montre : date + heure (heure de Paris), titre, lieu, places restantes
- [ ] Dans Supabase, ajouter une inscription de 5 participants à « Nettoyage de la plage du Minou » → la carte affiche 15 places restantes
- [ ] Mettre `nb_places` égal au nombre d'inscrits → « Complet »
- [ ] Une action dont la date est passée n'apparaît plus
- [ ] Connecté en groupe : même liste
- [ ] Déconnecté : `/actions` redirige vers la connexion

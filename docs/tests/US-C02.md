# US-C02 — Se connecter / se déconnecter

**Critère d'acceptation :** après connexion, inscriptions et points visibles.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `supabase/tests/US-C02.test.ts` : un citoyen voit ses inscriptions (avec le titre de l'action) et la somme de ses points ; jamais celles d'un autre ; rien en anonyme
- [x] `src/lib/points.test.ts` : total des points
- [x] `src/lib/dates.test.ts` : dates affichées en Europe/Paris (heure d'hiver / d'été)

## Checklist manuelle (téléphone ou DevTools à 390 px)
- [ ] `/connexion` avec un mauvais mot de passe → « Email ou mot de passe incorrect. »
- [ ] Connexion avec un compte citoyen valide → arrivée sur « Bonjour <pseudo> »
- [ ] La carte « Mes points » affiche le total (0 pour un nouveau compte)
- [ ] La section « Mes inscriptions » liste les inscriptions (ou « Vous n'êtes inscrit à aucune action »)
- [ ] Ajouter dans Supabase une inscription avec `presence_validee = true`, `points_gagnes = 10` → après rechargement : « Présence validée · +10 pts » et total = 10
- [ ] Recharger la page : on reste connecté
- [ ] « Se déconnecter » → retour à l'accueil visiteur ; le bouton « Se connecter » réapparaît
- [ ] Après déconnexion, `/profil` n'affiche plus aucune donnée
- [ ] Tout est lisible à 390 px (en-tête, carte des points, liste)

## RLS
Inscriptions filtrées par `profil_id = auth.uid()` côté base, même si le client oublie le filtre.

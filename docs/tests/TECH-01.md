# TECH-01 — Environnement, dépôt (PoC local)

**Critère d'acceptation :** l'app est accessible **en local** (critère initial « en ligne » adapté après l'abandon de Vercel ; à faire accepter par le PO).
**Statut :** à valider par le PO

## Tests automatisés
- [x] `npm run build`, `npm run lint`, `npm test` passent
- [x] `db/tests/auth-local.test.ts` : base locale créée (auth + migrations + démo), comptes de démo utilisables

## Vérifié dans Chrome (390 px)
- [x] Premier lancement : base créée dans IndexedDB, données de démo présentes
- [x] La base survit au rechargement ; « Réinitialiser les données de démo » efface les comptes créés et recharge la démo
- [x] Le build de production (`npm run build` puis `npm run preview`) charge bien la base
- [x] Plusieurs onglets partagent la même base (worker PGlite) : une action créée dans l'un est visible et réservable dans l'autre, rien n'est écrasé, tout est conservé après rechargement

## Checklist manuelle
- [ ] `npm install` puis `npm run dev` : l'accueil « Brigade anti-plastique » s'affiche sur http://localhost:5173
- [ ] Aucun service en ligne requis (fonctionne hors connexion une fois `npm install` fait)
- [ ] DevTools > mode appareil, 390 px : pas de défilement horizontal
- [ ] Recharger la page : on reste connecté, les données sont conservées
- [ ] Deux onglets : association dans l'un, citoyen dans l'autre (même navigateur ⇒ même session : se déconnecter/reconnecter dans un onglet change l'utilisateur des deux) ; une action publiée apparaît dans l'autre après rechargement
- [ ] Accueil (déconnecté) → « Réinitialiser les données de démo » → 2ᵉ clic pour confirmer → retour aux seules données de démo
- [ ] Console : `await bapSql('select email from auth.users')` liste les comptes
- [ ] Optionnel, téléphone : `npm run dev -- --host`, ouvrir l'adresse réseau affichée (même Wi-Fi)
- [ ] Aucun fichier `.env` ni secret dans le dépôt

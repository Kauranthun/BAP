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
- [x] Un 2ᵉ onglet affiche « BAP est déjà ouvert dans un autre onglet » ; à la fermeture du 1ᵉʳ, il se débloque automatiquement (vérifié dans Chrome)

## Checklist manuelle
- [ ] `npm install` puis `npm run dev` : l'accueil « Brigade anti-plastique » s'affiche sur http://localhost:5173
- [ ] Aucun service en ligne requis (fonctionne hors connexion une fois `npm install` fait)
- [ ] DevTools > mode appareil, 390 px : pas de défilement horizontal
- [ ] Recharger la page : on reste connecté, les données sont conservées
- [ ] Ouvrir l'app dans un 2ᵉ onglet → message « déjà ouvert » ; fermer le 1ᵉʳ → le 2ᵉ se débloque sans recharger
- [ ] Accueil (déconnecté) → « Réinitialiser les données de démo » → 2ᵉ clic pour confirmer → retour aux seules données de démo
- [ ] Console : `await bapSql('select email from auth.users')` liste les comptes
- [ ] Optionnel, téléphone : `npm run dev -- --host`, ouvrir l'adresse réseau affichée (même Wi-Fi)
- [ ] Aucun fichier `.env` ni secret dans le dépôt

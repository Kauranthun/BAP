# US-C01 — Créer un compte

**Critère d'acceptation :** email unique, mot de passe sécurisé.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `src/lib/motDePasse.test.ts` : refus si < 12 caractères, sans majuscule, sans minuscule ou sans chiffre ; format d'email
- [x] `db/tests/auth-local.test.ts` : mot de passe haché en bcrypt (jamais en clair) ; email unique **sans tenir compte de la casse** ; mot de passe faible refusé aussi par la base
- [x] Le trigger crée le profil avec le rôle choisi (citoyen / association), jamais admin (TECH-02)

## Vérifié dans Chrome (fonctions de l'app sur la base du navigateur)
- [x] `azerty` refusé avec la liste de ce qui manque ; `RadeDeBrest29` accepté → connecté
- [x] Même email en majuscules → « Un compte existe déjà avec cet email. »

## Checklist manuelle (téléphone ou DevTools à 390 px)
- [ ] `/inscription` : le formulaire tient en largeur 390 px, sans défilement horizontal
- [ ] Créer un compte citoyen valide → arrivée sur « Actions à venir », onglets Actions / Mon profil
- [ ] Console : `await bapSql('select nom, role, association_validee from profils')` → `citoyen`, `false`
- [ ] Se déconnecter, recréer un compte avec le **même email** (ou en majuscules) → « Un compte existe déjà avec cet email. »
- [ ] Mot de passe `azerty` → refusé, la liste de ce qui manque s'affiche
- [ ] Email `camille@exemple` → « Adresse email invalide. »
- [ ] Choisir « Une association » → mention « un administrateur devra valider votre compte » ; espace association « Compte en attente de validation »

## RLS
Le client ne peut écrire ni `role` ni `association_validee` (TECH-02) ; il ne lit pas `auth.users` (`auth-local.test.ts`).

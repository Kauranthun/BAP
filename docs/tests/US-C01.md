# US-C01 — Créer un compte

**Critère d'acceptation :** email unique, mot de passe sécurisé.
**Statut :** à valider par le PO

## Prérequis Supabase
- Authentication > Sign In / Providers > Email : *Minimum password length* = **12**, *Password requirements* = **Lowercase, uppercase letters and digits**
- Variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` renseignées (`.env.local` et Vercel)

## Tests automatisés (`npm test`)
- [x] Mot de passe : refus si < 12 caractères, sans majuscule, sans minuscule ou sans chiffre
- [x] Format d'email vérifié ; erreur « déjà inscrit » traduite en français
- [x] Le trigger crée le profil avec le rôle choisi (citoyen / association), jamais admin (TECH-02)

## Checklist manuelle (téléphone ou DevTools à 390 px)
- [ ] `/inscription` : le formulaire tient en largeur 390 px, sans défilement horizontal
- [ ] Créer un compte citoyen valide → redirection vers l'accueil « Bonjour <pseudo> » (ou message « Vérifiez vos emails » si la confirmation est activée)
- [ ] Supabase > Table `profils` : une ligne avec `role = citoyen`, `association_validee = false`
- [ ] Recréer un compte avec le **même email** → message « Un compte existe déjà avec cet email. »
- [ ] Mot de passe `azerty` → refusé, la liste de ce qui manque s'affiche
- [ ] Mot de passe `RadeDeBrest29` → accepté
- [ ] Email `camille@exemple` → « Adresse email invalide. »
- [ ] Choisir « Une association » → mention « un administrateur devra valider votre compte » ; profil créé avec `role = association`, non validé

## RLS
Le client ne peut écrire ni `role` ni `association_validee` (vérifié par `supabase/tests/TECH-02.test.ts`).

# Décisions techniques

Décisions non couvertes par `CLAUDE.md`, choisies au plus simple. À relire par l'équipe.

| Date | Élément | Décision | Raison |
|---|---|---|---|
| 2026-12-15 | TECH-01 | Linter : **oxlint** (fourni par le gabarit Vite actuel) au lieu d'ESLint ; `npm run lint` doit retourner 0. | Gabarit officiel, zéro configuration, rapide. |
| 2026-12-15 | TECH-01 | Tailwind CSS **v4** via le plugin `@tailwindcss/vite` (pas de `tailwind.config.js`). | Installation officielle la plus simple. |
| 2026-12-15 | TECH-01 | Le côté **PWA installable** (manifest, service worker, icônes) est reporté à **TECH-06**. | TECH-01 exige seulement une app vide en ligne ; évite de produire les icônes maintenant. |
| 2026-12-15 | TECH-01 | `vercel.json` réécrit toutes les routes vers `index.html`. | Prépare le routage côté client (pas de 404 au rechargement). |
| 2026-12-15 | TECH-01 | `.gitattributes` force les fins de ligne LF. | Équipe sous Windows + build Linux sur Vercel : évite les diffs parasites CRLF. |
| 2026-12-15 | TECH-02 | `actions.date` est un `timestamptz` (date **et** heure de début), affiché en Europe/Paris. Pas d'heure de fin. | Le modèle n'a qu'un champ date ; une heure de début suffit pour « horaires » (US-C04). |
| 2026-12-15 | TECH-02 | `code_presence` protégé par **droits par colonne** : `authenticated` ne peut pas le lire ; l'association l'obtiendra via une fonction serveur (US-A03). Le client doit lister les colonnes (`select('id,titre,…')`, jamais `*`). | La RLS filtre des lignes, pas des colonnes. |
| 2026-12-15 | TECH-02 | `niveau_pollution` = énumération `faible` / `moyen` / `fort`. | Valeurs les plus simples à saisir sur mobile. |
| 2026-12-15 | TECH-02 | Le profil est créé par un **trigger** sur `auth.users` à partir des métadonnées d'inscription ; le rôle `admin` n'est jamais accepté (promotion admin par SQL uniquement). `role` et `association_validee` ne sont pas modifiables par le client. | Empêche l'élévation de privilèges côté client. |
| 2026-12-15 | TECH-02 | Les actions sont lisibles par **tout utilisateur connecté** (pas par les visiteurs anonymes). | Le plus simple ; seul `code_presence` est sensible. |
| 2026-12-15 | TECH-02 | Tests RLS automatisés avec **Vitest + PGlite** (PostgreSQL WASM) et une simulation de Supabase (`supabase/tests/supabase-stub.sql`). | Pas de Docker / CLI Supabase sur le poste ; vérifie le vrai SQL sans compte. |
| 2026-12-15 | TECH-02 | Migrations SQL dans `supabase/migrations/`, appliquées à la main via le SQL Editor de Supabase. | Pas de CLI Supabase installée ; aucune clé à manipuler. |
| 2026-12-15 | US-C01 | Mot de passe : **12 caractères min.** avec minuscule, majuscule et chiffre, vérifié côté client **et** dans le réglage Supabase Auth. | Recommandation CNIL (12 caractères + complexité) et option native de Supabase. |
| 2026-12-15 | US-C01 | Le formulaire d'inscription propose **Citoyen** ou **Association** (compte non validé par défaut). Le compte groupe arrive avec US-G01. | Le backlog n'a pas d'élément « inscription association » alors que US-ADM01 suppose ces comptes ; c'est le plus simple. |
| 2026-12-15 | US-C01 | **Confirmation d'email désactivée** dans Supabase pour le PoC ; le code gère quand même les deux cas. | Le SMTP par défaut de Supabase est limité à quelques mails/heure : bloquant en démo. |
| 2026-12-15 | US-C01 | Routage avec `react-router` ; client `@supabase/supabase-js` avec la seule clé anon. | Bibliothèques standard. |
| 2026-12-15 | TECH-03 | Accès par rôle centralisé dans `src/lib/roles.ts` + un seul composant de garde `RouteProtegee`. La sécurité réelle reste la RLS. | Une seule source de vérité, testable. |
| 2026-12-15 | TECH-03 | Un compte **admin** se crée uniquement par SQL (promotion d'un compte existant). | Aucun écran de création d'admin dans le MVP ; empêche toute auto-promotion. |
| 2026-12-15 | TECH-03 | L'admin n'a pas accès aux écrans citoyen (pas d'inscription à une action) ; l'association non plus. | « Chaque rôle n'accède qu'à ses écrans ». |
| 2026-12-15 | TECH-05 | Les 2 associations de démo sont de **vrais comptes Auth** (domaine réservé `example.org`, mot de passe de démo `RadeDeBrest29` écrit dans le seed). **À supprimer avant toute mise en production.** | Le PO doit pouvoir se connecter en tant qu'association pendant la démo ; ce ne sont pas des secrets d'infrastructure. |
| 2026-12-15 | TECH-05 | Dates des actions **relatives** au jour d'exécution (J+3 à J+21) ; identifiants fixes et `on conflict do nothing` pour rejouer le script. | Les actions restent « à venir » quel que soit le jour de la démo. |
| 2026-12-15 | US-C03 | Places restantes calculées par la fonction `places_restantes(action_id)` (security definer, ne renvoie qu'un nombre) et exposées par la vue `actions_a_venir` (`security_invoker`). | Le citoyen ne voit pas les inscriptions des autres mais doit connaître le total ; une fonction sur la ligne entière échouerait à cause des droits par colonne (code_presence). |
| 2026-12-15 | US-C03 | « À venir » = date de début ≥ maintenant. | Le plus simple ; une action commencée disparaît de la liste (elle reste dans « Mes inscriptions »). |

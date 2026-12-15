# CLAUDE.md — PoC BAP (Brigade anti-plastique)

Rôle de Claude : développeur senior qui aide à réaliser le PoC de l'application BAP (Brigade anti-plastique) : une PWA de ramassage de déchets sur la rade de Brest. C'est un TP en 4 sprints de 2h, réalisé par une équipe de 2 développeurs (Maël, Corentin), avec Anna-Eve (PO) et Adrien (SM). Le PO valide chaque élément.

## 1. Vision et périmètre
- Utilisateur principal du MVP : le citoyen bénévole. Résultat attendu : depuis son téléphone, il trouve une action de ramassage près de chez lui, s'y inscrit, y participe, et voit ses points crédités après validation de sa présence.
- Autres acteurs du MVP : association organisatrice, école ou entreprise (compte groupe géré par un référent), administrateur BAP.
- HORS MVP, ne pas implémenter même si c'est tentant : connexion Google/Apple, notifications, messagerie, carte, filtres, photos, position GPS, rappels, agenda, partage, badges, classements, statistiques, catalogue et bons de réduction, espace partenaire, modération avancée, tutoriel, modification d'action.

## 2. Stack imposée
- Front : React + Vite + TypeScript + Tailwind CSS, mobile-first, installable (PWA).
- Back : **aucun serveur**. Base PostgreSQL embarquée dans le navigateur (PGlite, WASM), enregistrée dans IndexedDB ; authentification locale email + mot de passe (bcrypt via pgcrypto) ; Row Level Security sur TOUTES les tables.
- Exécution : **PoC local uniquement** (`npm run dev`). Pas d'hébergement, pas de Supabase, pas de Vercel.
- Git + GitHub. Aucun secret commité.
- *Stack modifiée le 2026-12-15 à la demande de l'équipe (Supabase + Vercel abandonnés au profit d'un PoC local) ; voir `docs/DECISIONS.md`.*

## 3. Modèle de données (TECH-02)
- profils : id (= auth.users.id), nom ou pseudo, role (citoyen | association | groupe | admin), type_structure (ecole | entreprise | null), nom_referent, association_validee (bool).
- actions : id, association_id, titre, date, lieu, point_rdv, materiel, nb_places, code_presence.
- inscriptions : id, profil_id, action_id, nb_participants (1 pour un citoyen), presence_validee (bool), points_gagnes (int). Contrainte unique (profil_id, action_id).
- signalements : id, auteur_id, lieu, description, niveau_pollution, date, statut (nouveau | traite).

## 4. Règles métier
- Barème (TECH-04, à faire confirmer par le PO) : 10 points par participation validée ; niveau = 1 + partie entière(total / 50).
- Places restantes = nb_places − somme des nb_participants inscrits. Inscription refusée si les places ne suffisent pas.
- Code de présence : unique par action, valable uniquement le jour de l'action (fuseau Europe/Paris), utilisable une seule fois par inscrit.
- Compte groupe : ne stocke que le nom, le type, le référent et le nombre de participants. Jamais le nom des élèves.
- Points d'un groupe = nombre de présents validés, plafonné au nombre d'inscrits.
- Une association non validée ne peut pas publier d'action.
- Données de démo : 2 associations validées et 5 actions fictives à Plouzané, Moulin Blanc et Plougastel-Daoulas.

## 5. Backlog MVP (Must, 68 pts) à réaliser dans cet ordre
| Sprint | ID | Élément | Critère d'acceptation | Pts |
|---|---|---|---|---|
| 0 | TECH-01 | Environnement, dépôt, déploiement | App vide accessible en ligne | 5 |
| 1 | TECH-02 | Modèle de données | Les 4 tables existent, RLS active | 3 |
| 1 | US-C01 | Créer un compte | Email unique, mot de passe sécurisé | 3 |
| 1 | US-C02 | Se connecter / déconnecter | Après connexion : inscriptions et points visibles | 2 |
| 1 | TECH-03 | Rôles citoyen / association / groupe / admin | Chaque rôle n'accède qu'à ses écrans | 5 |
| 1 | TECH-05 | Données de démo | 2 associations validées, 5 actions | 1 |
| 1 | US-C03 | Liste des actions à venir | Date, lieu, places restantes, triées par date | 2 |
| 2 | US-A01 | Créer une action (association) | L'action apparaît côté citoyens et groupes | 3 |
| 2 | US-C04 | Détail d'une action | RDV, horaires, matériel affichés | 1 |
| 2 | US-C05 | S'inscrire en un clic | Places décrémentées ; refus si complet | 3 |
| 2 | US-C27 | Mes inscriptions | Liste filtrée sur l'utilisateur | 2 |
| 2 | US-C06 | Se désinscrire | La place est libérée | 1 |
| 2 | US-G01 | Compte groupe (école / entreprise) | Compte distinct, type et référent renseignés | 3 |
| 2 | US-A02 | Voir les inscrits | Noms et nombre de participants, groupes compris | 2 |
| 3 | US-G02 | Inscrire un groupe avec N participants | N places réservées ; refus si insuffisant | 3 |
| 3 | US-A03 | Obtenir un code de présence | Code unique par action | 2 |
| 3 | US-C07 | Saisir le code de présence | Jour J uniquement, une fois, inscrit seulement | 5 |
| 3 | TECH-04 | Barème points et niveaux | Points crédités automatiquement après validation | 3 |
| 3 | US-ADM01 | Valider les comptes associations | Association non validée ne peut pas publier | 3 |
| 4 | US-C08 | Voir ses points et son total | Historique et total sur le profil | 2 |
| 4 | US-C09 | Voir son niveau | Niveau et progression affichés | 2 |
| 4 | US-G03 | Valider la présence du groupe | Points selon présents, plafonnés aux inscrits | 2 |
| 4 | US-C28 | Signaler une zone de déchets | Lieu, description, niveau de pollution | 3 |
| 4 | US-A06 | Consulter les signalements | Liste par date ; marquer « traité » | 2 |
| 4 | TECH-06 | Interface mobile-first | Parcours complet utilisable sur téléphone | 5 |

Les éléments Should et Could ne font pas partie du PoC sauf demande explicite.

## 6. Organisation Git (obligatoire)
- Une branche par élément : `feature/US-C05-inscription-un-clic` ou `tech/TECH-02-modele-donnees`.
- Commits atomiques, préfixés par l'ID : `US-C05: permettre l'inscription en un clic`. Dans le corps du commit, lister les critères d'acceptation vérifiés.
- Fusion dans main avec `--no-ff` seulement quand le build et le lint passent.
- Tag `sprint-N` à la fin de chaque sprint.
- Un fichier `docs/tests/<ID>.md` avec la checklist de test manuel de chaque élément.

## 7. Définition de « terminé »
Un élément est terminé si : le critère d'acceptation est rempli, le build et le lint passent, la RLS est vérifiée pour le rôle concerné, l'écran fonctionne à 390 px de large, et la branche est fusionnée. La validation par le PO est humaine : tu marques l'élément « à valider », tu ne le déclares jamais validé.

## 8. Règles de travail
- `CLAUDE.md` (ce fichier) reprend les sections 1 à 8 du prompt initial. C'est la mémoire de Claude entre les sessions.
- Avant chaque élément, annoncer le plan en 5 lignes maximum.
- Si une décision n'est pas couverte par ce document, choisir la solution la plus simple, la consigner dans `docs/DECISIONS.md` et la signaler.
- Ne pas créer de compte GitHub (ou autre service en ligne) à la place de l'utilisateur : le guider pas à pas pour ces étapes et attendre sa confirmation.

## Suivi des éléments
| ID | Statut |
|---|---|
| TECH-01 | à valider (critère adapté : app accessible **en local**, à faire accepter par le PO) |
| TECH-02 | à valider |
| US-C01 | à valider |
| US-C02 | à valider |
| TECH-03 | à valider |
| TECH-05 | à valider |
| US-C03 | à valider |
| US-A01 | à valider |
| US-C04 | à valider |
| US-C05 | à valider |
| US-C27 | à valider |
| US-C06 | à valider |
| US-G01 | à valider |
| US-A02 | à valider |
| US-G02 | à valider |
| US-A03 | à valider |
| US-C07 | à valider |
| TECH-04 | à valider (barème à confirmer par le PO) |
| US-ADM01 | à valider |
| US-C08 | à valider |
| US-C09 | à valider |
| US-G03 | à valider (règle de points du groupe à confirmer par le PO) |
| US-C28 | à valider |
| US-A06 | à valider |
| TECH-06 | à valider (à tester sur un vrai téléphone) |

## Repères techniques
- `npm run build`, `npm run lint` (oxlint), `npm test` (Vitest : unitaires + RLS sur PGlite) doivent passer avant toute fusion.
- SQL : `db/auth-local.sql` (auth locale) puis `db/migrations/*.sql` puis `db/seed.sql`, exécutés au premier lancement par `src/lib/base.ts`. Changer un fichier SQL crée une nouvelle base locale (empreinte dans le nom).
- Accès aux données : uniquement via `src/lib/api.ts` → `enTantQue(uid, …)` (`src/lib/rls.ts`), donc toujours avec la RLS. Tests SQL : `db/tests/`.
- Console de dev : `await bapSql('select * from profils')` (super-utilisateur, sans RLS).
- Un seul onglet à la fois (verrou Web Locks, `src/lib/base.ts`) ; un 2ᵉ onglet attend la fermeture du 1ᵉʳ.
- Accès par rôle : `src/lib/roles.ts` + `src/auth/RouteProtegee.tsx`. Toujours lister les colonnes de `actions` (jamais `*`, `code_presence` est protégé).

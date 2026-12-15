# BAP — Brigade anti-plastique

PoC **local** d'une PWA de ramassage de déchets sur la rade de Brest.

Stack : React + Vite + TypeScript + Tailwind CSS · base PostgreSQL embarquée dans le navigateur (PGlite) · aucun serveur.

## Démarrer
```bash
npm install
npm run dev        # http://localhost:5173
```
Au premier lancement, la base est créée dans le navigateur (IndexedDB) avec les données de démo.
Elle survit au rechargement de la page ; chaque navigateur a sa propre base.
**Un seul onglet à la fois** : un 2ᵉ onglet attend que le 1ᵉʳ soit fermé.

## Comptes de démo (mot de passe `RadeDeBrest29`)
| Email | Rôle |
|---|---|
| rade-propre@example.org | association validée |
| mains-bleues@example.org | association validée |
| admin@example.org | administrateur |

Les comptes citoyens se créent via « Créer un compte ».

## Outils
- **Réinitialiser** : lien « Réinitialiser les données de démo » en bas de l'accueil (déconnecté).
- **Inspecter la base** (mode dev) : console du navigateur → `await bapSql('select * from profils')` (sans RLS).
- **Tester sur téléphone** : `npm run dev -- --host` puis ouvrir l'adresse réseau affichée (même Wi-Fi).
- **Installer l'app (PWA)** : `npm run build` puis `npm run preview`, ouvrir http://localhost:4173 dans Chrome → icône « Installer » de la barre d'adresse. Une fois chargée, l'app fonctionne hors ligne.
  Sur téléphone (`npm run preview -- --host`, adresse réseau en `http://`) l'app fonctionne mais **ne s'installe pas** : le navigateur exige `https` ou `localhost`.
- **Icônes** : `node scripts/generer-icones.mjs` régénère `public/icons/`.

## Scripts
- `npm run dev` : serveur de développement
- `npm run build` : vérification TypeScript + build de production
- `npm run lint` : lint (oxlint)
- `npm test` : tests unitaires + tests SQL/RLS (Vitest + PGlite)
- `npm run preview` : prévisualiser le build

## Organisation
- `db/` : SQL (auth locale, migrations, données de démo) et tests de la base
- `src/lib/api.ts` : accès aux données, toujours au nom de l'utilisateur connecté (RLS)
- `CLAUDE.md` : périmètre, règles métier, backlog · `docs/DECISIONS.md` · `docs/tests/<ID>.md`

# Décisions techniques

Décisions non couvertes par `CLAUDE.md`, choisies au plus simple. À relire par l'équipe.

| Date | Élément | Décision | Raison |
|---|---|---|---|
| 2026-12-15 | TECH-01 | Linter : **oxlint** (fourni par le gabarit Vite actuel) au lieu d'ESLint ; `npm run lint` doit retourner 0. | Gabarit officiel, zéro configuration, rapide. |
| 2026-12-15 | TECH-01 | Tailwind CSS **v4** via le plugin `@tailwindcss/vite` (pas de `tailwind.config.js`). | Installation officielle la plus simple. |
| 2026-12-15 | TECH-01 | Le côté **PWA installable** (manifest, service worker, icônes) est reporté à **TECH-06**. | TECH-01 exige seulement une app vide en ligne ; évite de produire les icônes maintenant. |
| 2026-12-15 | TECH-01 | `vercel.json` réécrit toutes les routes vers `index.html`. | Prépare le routage côté client (pas de 404 au rechargement). |
| 2026-12-15 | TECH-01 | `.gitattributes` force les fins de ligne LF. | Équipe sous Windows + build Linux sur Vercel : évite les diffs parasites CRLF. |

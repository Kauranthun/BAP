# TECH-01 — Environnement, dépôt, déploiement

**Critère d'acceptation :** l'app vide est accessible en ligne.
**Statut :** à valider par le PO

## Checklist de test manuel
- [ ] `npm install` puis `npm run dev` : la page « Hello BAP » s'affiche sur http://localhost:5173
- [ ] `npm run build` se termine sans erreur
- [ ] `npm run lint` se termine sans erreur (code de sortie 0)
- [ ] Les styles Tailwind sont appliqués (fond bleu clair, titre en gras centré)
- [ ] DevTools > mode appareil, largeur 390 px : pas de défilement horizontal, texte lisible
- [ ] Aucun fichier `.env` commité ; `.env.example` présent, sans clé service_role
- [ ] Le dépôt GitHub contient la branche `main`
- [ ] L'URL Vercel de production affiche « Hello BAP »
- [ ] Un push sur `main` déclenche un nouveau déploiement Vercel automatiquement
- [ ] Testé sur un vrai téléphone via l'URL Vercel

## RLS
Sans objet (aucune table à ce stade).

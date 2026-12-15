# BAP — Brigade anti-plastique

PoC d'une PWA de ramassage de déchets sur la rade de Brest.

Stack : React + Vite + TypeScript + Tailwind CSS · Supabase · Vercel.

## Démarrer
```bash
npm install
cp .env.example .env.local   # puis renseigner les clés Supabase (anon uniquement)
npm run dev
```

## Scripts
- `npm run dev` : serveur de développement
- `npm run build` : vérification TypeScript + build de production
- `npm run lint` : lint (oxlint)
- `npm run preview` : prévisualiser le build

## Documentation
- `CLAUDE.md` : périmètre, règles métier, backlog, organisation Git
- `docs/DECISIONS.md` : décisions techniques
- `docs/tests/<ID>.md` : checklists de test manuel par élément

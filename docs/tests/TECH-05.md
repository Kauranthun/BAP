# TECH-05 — Données de démo

**Critère d'acceptation :** 2 associations validées, 5 actions.
**Statut :** à valider par le PO

## Contenu (`supabase/seed.sql`, données fictives)
| Association (validée) | Email de démo | Mot de passe |
|---|---|---|
| Rade Propre | rade-propre@example.org | RadeDeBrest29 |
| Les Mains Bleues d'Iroise | mains-bleues@example.org | RadeDeBrest29 |

| J+ | Action | Lieu | Places |
|---|---|---|---|
| 3 | Nettoyage de la plage du Minou (09:30) | Plouzané | 20 |
| 6 | Ramassage sur la plage du Moulin Blanc (14:00) | Brest — Moulin Blanc | 30 |
| 10 | Grève de Kerdéniel : laisse de mer (10:00) | Plougastel-Daoulas | 15 |
| 14 | Port de plaisance du Moulin Blanc (09:00) | Brest — Moulin Blanc | 12 |
| 21 | Anse du Dellec en famille (14:30) | Plouzané | 25 |

Les dates sont relatives au jour où le script est exécuté.

## Tests automatisés (`npm test`, `supabase/tests/TECH-05.test.ts`)
- [x] 2 associations, toutes deux validées
- [x] 5 actions, toutes à venir, aux 3 lieux demandés
- [x] Script rejouable sans doublon
- [x] Un citoyen voit les 5 actions (RLS)

## Checklist manuelle (vrai projet Supabase)
- [ ] SQL Editor : exécuter `supabase/seed.sql` sans erreur (après la migration)
- [ ] Table `profils` : 2 associations, `association_validee = true`
- [ ] Table `actions` : 5 lignes
- [ ] Se connecter sur l'app avec `rade-propre@example.org` / `RadeDeBrest29` → espace association « Compte association validé », 3 actions listées
- [ ] Idem avec `mains-bleues@example.org` → 2 actions
- [ ] Exécuter le seed une 2ᵉ fois → toujours 2 associations et 5 actions

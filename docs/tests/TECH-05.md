# TECH-05 — Données de démo

**Critère d'acceptation :** 2 associations validées, 5 actions.
**Statut :** à valider par le PO

## Contenu (`db/seed.sql`, données fictives, chargées au premier lancement)
| Compte | Email | Mot de passe |
|---|---|---|
| Rade Propre (association validée) | rade-propre@example.org | RadeDeBrest29 |
| Les Mains Bleues d'Iroise (association validée) | mains-bleues@example.org | RadeDeBrest29 |
| Admin BAP (administrateur) | admin@example.org | RadeDeBrest29 |

| J+ | Action | Lieu | Places |
|---|---|---|---|
| 3 | Nettoyage de la plage du Minou (09:30) | Plouzané | 20 |
| 6 | Ramassage sur la plage du Moulin Blanc (14:00) | Brest — Moulin Blanc | 30 |
| 10 | Grève de Kerdéniel : laisse de mer (10:00) | Plougastel-Daoulas | 15 |
| 14 | Port de plaisance du Moulin Blanc (09:00) | Brest — Moulin Blanc | 12 |
| 21 | Anse du Dellec en famille (14:30) | Plouzané | 25 |

Les dates sont relatives au jour où la base locale est créée (ou réinitialisée).

## Tests automatisés (`npm test`, `db/tests/TECH-05.test.ts`)
- [x] 2 associations, toutes deux validées ; 1 admin
- [x] 5 actions, toutes à venir, aux 3 lieux demandés
- [x] Script rejouable sans doublon
- [x] Un citoyen voit les 5 actions (RLS)

## Vérifié dans Chrome
- [x] Connexion `rade-propre@example.org` → « Compte association validé », 3 actions ; `admin@example.org` → 2 associations « Validée »

## Checklist manuelle
- [ ] Se connecter avec `rade-propre@example.org` / `RadeDeBrest29` → espace association validé, 3 actions
- [ ] Idem avec `mains-bleues@example.org` → 2 actions
- [ ] `admin@example.org` → écran « Associations » avec les 2 associations validées
- [ ] Citoyen : `/actions` liste les 5 actions
- [ ] « Réinitialiser les données de démo » → les 5 actions sont recréées, datées à partir d'aujourd'hui

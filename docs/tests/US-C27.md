# US-C27 — Mes inscriptions

**Critère d'acceptation :** liste filtrée sur l'utilisateur.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `db/tests/US-C27.test.ts` : le citoyen voit ses 3 inscriptions triées par date (passées marquées terminées) ; jamais celles d'un autre ; demander la liste d'un autre renvoie vide (RLS)
- [x] `src/lib/roles.test.ts` : onglet `/inscriptions` pour citoyen et groupe uniquement

## Checklist manuelle (390 px)
- [ ] Nouveau citoyen : onglet « Inscriptions » → « Vous n'êtes inscrit à aucune action » + lien vers les actions
- [ ] S'inscrire à 2 actions → elles apparaissent dans « À venir (2) », de la plus proche à la plus lointaine, statut « Inscrit »
- [ ] Toucher une inscription → détail de l'action avec « ✓ Vous êtes inscrit »
- [ ] Se connecter avec un 2ᵉ citoyen → ses inscriptions seulement (aucune du 1ᵉʳ)
- [ ] Console : créer une participation passée validée, ex.
  `await bapSql("insert into actions (id, association_id, titre, date, lieu, point_rdv, nb_places) values ('c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'Action passée', now() - interval '5 days', 'Plouzané', 'Ici', 10)")`
  puis `await bapSql("insert into inscriptions (profil_id, action_id, presence_validee, points_gagnes) select p.id, 'c0000000-0000-4000-8000-000000000001', true, 10 from profils p join auth.users u on u.id = p.id where u.email = 'moi@exemple.fr'")`
  → section « Passées (1) », « Présence validée · +10 pts »
- [ ] Onglets Actions / Inscriptions / Profil lisibles à 390 px

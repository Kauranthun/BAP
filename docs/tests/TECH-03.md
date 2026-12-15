# TECH-03 — Rôles citoyen / association / groupe / admin

**Critère d'acceptation :** chaque rôle n'accède qu'à ses écrans.
**Statut :** à valider par le PO

## Écrans par rôle (`src/lib/roles.ts`)
| Rôle | Écrans | Accueil après connexion |
|---|---|---|
| citoyen | `/actions`, `/profil` | `/actions` |
| groupe | `/actions`, `/profil` | `/actions` |
| association | `/association` | `/association` |
| admin | `/admin` | `/admin` |
| visiteur | `/`, `/connexion`, `/inscription` | — |

## Tests automatisés (`npm test`)
- [x] `src/lib/roles.test.ts` : 15 cas d'accès autorisé / refusé
- [x] `db/tests/TECH-03.test.ts` : seul l'admin lit la liste des associations ; seule une association **validée** publie ; association et admin ne s'inscrivent pas ; citoyen (1 place) et groupe (N places) s'inscrivent

## Préparer les comptes de test
- Citoyen, association : via `/inscription`
- Admin : compte de démo `admin@example.org` / `RadeDeBrest29`. Pour promouvoir un autre compte (console) :
  `await bapSql("update profils set role = 'admin' where id = (select id from auth.users where email = 'moi@exemple.fr')")`
- Groupe : formulaire avec US-G01 (sprint 2). En attendant, créer un compte citoyen puis (console) :
  `await bapSql("update profils set role = 'groupe', type_structure = 'ecole', nom_referent = 'M. Le Gall' where id = (select id from auth.users where email = 'groupe@exemple.fr')")`
  puis se déconnecter / reconnecter.

## Checklist manuelle (390 px)
- [ ] Visiteur : ouvrir `/actions`, `/profil`, `/association`, `/admin` → redirection vers `/connexion`
- [ ] Citoyen : onglets « Actions » et « Mon profil » ; taper `/association` ou `/admin` dans l'URL → retour à `/actions`
- [ ] Groupe : onglets « Actions » et « Mon groupe » ; `/admin` → retour à `/actions`
- [ ] Association non validée : `/association` affiche « Compte en attente de validation » ; `/actions` et `/admin` → retour à `/association`
- [ ] Association validée (`rade-propre@example.org`) : « Compte association validé »
- [ ] Admin : `/admin` liste les associations avec « Validée » / « En attente » ; `/profil` → retour à `/admin`
- [ ] Le rôle est affiché à côté du logo BAP ; l'onglet actif est mis en évidence
- [ ] Navigation lisible et cliquable à 390 px (cibles ≥ 44 px)

## RLS
Les gardes de routes ne sont que de la navigation ; la protection réelle est la RLS (testée ci-dessus).

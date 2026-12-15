# TECH-03 — Rôles citoyen / association / groupe / admin

**Critère d'acceptation :** chaque rôle n'accède qu'à ses écrans.
**Statut :** à valider par le PO

## Écrans par rôle (`src/lib/roles.ts`)
| Rôle | Écrans | Accueil après connexion |
|---|---|---|
| citoyen | `/actions`, `/inscriptions`, `/profil` | `/actions` |
| groupe | `/actions`, `/inscriptions`, `/profil` | `/actions` |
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
- Groupe : « Créer un compte » → « École / entreprise » (US-G01).

## Checklist manuelle (390 px)
- [ ] Visiteur : ouvrir `/actions`, `/profil`, `/association`, `/admin` → redirection vers `/connexion`
- [ ] Citoyen : onglets « Actions », « Inscriptions » et « Profil » ; taper `/association` ou `/admin` dans l'URL → retour à `/actions`
- [ ] Groupe : onglets « Actions », « Inscriptions » et « Groupe » ; `/admin` → retour à `/actions`
- [ ] Association non validée : `/association` affiche « Compte en attente de validation » ; `/actions` et `/admin` → retour à `/association`
- [ ] Association validée (`rade-propre@example.org`) : « Compte association validé »
- [ ] Admin : `/admin` liste les associations avec « Validée » / « En attente » ; `/profil` → retour à `/admin`
- [ ] Le rôle est affiché à côté du logo BAP ; l'onglet actif est mis en évidence
- [ ] Navigation lisible et cliquable à 390 px (cibles ≥ 44 px)

## RLS
Les gardes de routes ne sont que de la navigation ; la protection réelle est la RLS (testée ci-dessus).

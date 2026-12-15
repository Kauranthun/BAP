# US-G01 — Compte groupe (école / entreprise)

**Critère d'acceptation :** compte distinct, type et référent renseignés.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-G01.test.ts`)
- [x] École et entreprise : compte `groupe` distinct, avec type et nom du référent
- [x] Refus sans référent, sans type, ou avec un type inconnu
- [x] Aucune colonne pour des noms de participants (seulement nom, type, référent, nombre de participants)
- [x] Le groupe ne peut changer ni son type ni son rôle

## Checklist manuelle (390 px)
- [ ] « Créer un compte » → « École / entreprise » : apparaissent « Type de structure » (École / Entreprise) et « Nom du référent », mention « jamais leurs noms »
- [ ] Sans type ou sans référent → message d'erreur
- [ ] Compte créé → rôle « Groupe » dans l'en-tête ; onglets Actions / Inscriptions / Groupe
- [ ] Onglet « Groupe » : Type = École, Référent = nom saisi, points
- [ ] Console : `await bapSql("select nom, role, type_structure, nom_referent from profils where role = 'groupe'")` → la ligne existe
- [ ] Les 3 choix de type de compte tiennent sur une ligne à 390 px

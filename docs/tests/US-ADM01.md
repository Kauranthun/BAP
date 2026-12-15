# US-ADM01 — Valider les comptes associations

**Critère d'acceptation :** une association non validée ne peut pas publier.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-ADM01.test.ts`)
- [x] Une association qui vient de s'inscrire est « en attente » et sa publication est refusée (RLS)
- [x] L'admin voit toutes les associations, celles en attente en premier
- [x] Ni l'association elle-même, ni une autre, ni un citoyen, ni un visiteur ne peuvent valider ; écrire directement `association_validee` est refusé
- [x] Après validation par l'admin, l'association publie ; les autres restent en attente
- [x] Valider un compte qui n'est pas une association est refusé, rien ne change

## Checklist manuelle (390 px)
- [ ] Créer un compte « Association » (ex. Les Goélands) → espace association : « Compte en attente de validation… », **pas** de bouton « Publier une action »
- [ ] Se connecter `admin@example.org` / `RadeDeBrest29` → « Associations » : « 1 en attente de validation », Les Goélands en tête avec un bouton « Valider »
- [ ] Cliquer « Valider » → « « Les Goélands » est validée… », badge « Validée », « Aucune association en attente »
- [ ] Se reconnecter avec l'association → bouton « + Publier une action » présent ; publier une action → elle apparaît côté citoyens
- [ ] Un nom d'association très long passe à la ligne, sans défilement horizontal
- [ ] Citoyen ou association qui tape `/admin` dans l'adresse → renvoyé vers son propre écran (TECH-03)

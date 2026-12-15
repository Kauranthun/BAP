# US-A01 — Créer une action (association)

**Critère d'acceptation :** l'action apparaît côté citoyens et groupes.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `db/tests/US-A01.test.ts` : association validée → action créée à l'heure de Paris saisie ; visible par un citoyen **et** un groupe avec toutes ses places ; date passée non enregistrée ; refus pour association non validée, citoyen, ou au nom d'une autre association ; `code_presence` non modifiable
- [x] `src/lib/validationAction.test.ts` : champs obligatoires, longueurs, places entières de 1 à 500

## Checklist manuelle (390 px)
- [ ] Se connecter `rade-propre@example.org` / `RadeDeBrest29` → bouton « + Publier une action »
- [ ] Formulaire vide → « Publier » affiche la liste des champs manquants
- [ ] Remplir : titre, date de demain, 10:00, lieu, point de RDV, matériel, 12 places → « Action publiée » ; l'action apparaît dans « Mes actions »
- [ ] Date du jour avec une heure déjà passée → « La date et l'heure de début doivent être dans le futur. »
- [ ] Se déconnecter, se connecter en citoyen → l'action est dans « Actions à venir », 12 places restantes, à 10:00
- [ ] Idem avec un compte groupe
- [ ] Compte association **non validé** (créé via « Créer un compte ») : pas de bouton ; `/association/nouvelle` affiche « doit être validé »
- [ ] Le formulaire tient à 390 px (date et heure côte à côte)

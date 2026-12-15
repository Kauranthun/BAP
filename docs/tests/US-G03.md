# US-G03 — Valider la présence du groupe

**Critère d'acceptation :** points selon présents, plafonnés aux inscrits.
**Règle appliquée (à confirmer par le PO) :** points du groupe = 10 (barème TECH-04) × nombre de présents, plafonné au nombre d'inscrits du groupe.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-G03.test.ts`)
- [x] 10 présents sur 12 inscrits → 100 points ; 15 présents déclarés pour 12 inscrits → 120 points (plafond)
- [x] Une seule fois ; mauvais code refusé ; jour J uniquement ; 0 présent refusé
- [x] Groupe non inscrit refusé ; citoyen, association et visiteur refusés (le citoyen garde US-C07)
- [x] Le groupe ne peut pas écrire ses points directement

## Checklist manuelle (390 px)
Préparer : `rade-propre@example.org` publie une action **aujourd'hui** (heure à venir, 30 places) et note son code.
- [ ] Compte groupe → l'action → « Inscrire le groupe » avec 12 participants
- [ ] « Inscriptions » : « Aujourd'hui : saisir le code de présence → · 12 participants »
- [ ] Détail : champs « Code de présence » et « Nombre de présents » (aide : « 12 inscrits : les points comptent au plus 12 présents »)
- [ ] Code faux → « Code incorrect… » ; 0 présent → « Indiquez au moins 1 présent. »
- [ ] Bon code + 10 présents → « Présence du groupe validée… », « ✓ Présence validée · +100 points »
- [ ] (Autre groupe) bon code + 15 présents pour 12 inscrits → « +120 points »
- [ ] « Groupe » (profil) : total, niveau et historique mis à jour
- [ ] Une 2ᵉ validation est impossible (le formulaire a disparu)

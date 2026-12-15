# US-C07 — Saisir le code de présence

**Critère d'acceptation :** jour J uniquement, une fois, inscrit seulement.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`, `db/tests/US-C07.test.ts`)
- [x] Bon code (même en minuscules, avec espaces) → présence validée
- [x] Mauvais code, ou code d'une autre action → refusé, présence inchangée
- [x] Une seule fois : 2ᵉ saisie refusée (« déjà validée »)
- [x] Jour J uniquement : refus la veille et le lendemain ; **jour de Paris** : action à 00:30 (Paris) acceptée, action d'hier 23:30 refusée
- [x] Inscrit seulement : citoyen non inscrit refusé même avec le bon code ; groupe et association refusés (groupe : US-G03) ; visiteur refusé
- [x] Le citoyen ne peut pas écrire `presence_validee` directement dans la table (RLS / droits)

## Checklist manuelle (390 px)
Préparer une action **aujourd'hui** : `rade-propre@example.org` → « Publier une action » → date du jour, heure plus tard dans la journée (ex. 23:00), 10 places.
Ouvrir ensuite cette action côté association et noter le **code de présence**.
- [ ] Citoyen : s'inscrire à cette action → le détail affiche le champ « Code de présence » et « Valider ma présence »
- [ ] Onglet « Inscriptions » : la ligne indique « Aujourd'hui : saisir le code de présence → » et mène au détail
- [ ] Saisir un code faux → « Code incorrect. Vérifiez-le auprès de l'association. »
- [ ] Saisir le bon code (minuscules acceptées) → « Présence validée, merci… », bandeau « ✓ Présence validée », le champ disparaît, on ne peut plus se désinscrire
- [ ] Inscription à une action d'un autre jour (ex. « Ramassage sur la plage du Moulin Blanc ») → pas de champ, seulement « Le jour de l'action, saisissez ici le code… »
- [ ] Un autre citoyen non inscrit : pas de champ sur le détail
- [ ] Compte groupe inscrit à l'action du jour : pas de champ de code (validation du groupe : US-G03)

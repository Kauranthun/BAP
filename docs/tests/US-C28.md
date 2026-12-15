# US-C28 — Signaler une zone de déchets

**Critère d'acceptation :** lieu, description, niveau de pollution.
**Statut :** à valider par le PO

## Tests automatisés (`npm test`)
- [x] `db/tests/US-C28.test.ts` : citoyen et groupe signalent (lieu, description, niveau) ; date du jour et statut « nouveau » posés par la base
- [x] Chacun ne voit que ses signalements ; impossible de signaler au nom d'un autre ou en visiteur
- [x] L'auteur ne choisit ni le statut ni la date ; la base refuse lieu/description trop courts et niveau inconnu
- [x] `src/lib/validationSignalement.test.ts` et `src/lib/roles.test.ts` (onglet « Signaler » : citoyen et groupe seulement)

## Checklist manuelle (390 px)
- [ ] Citoyen : 4 onglets « Actions · Inscriptions · Signaler · Profil » lisibles, sans débordement
- [ ] « Signaler » → envoyer vide → 3 messages (lieu, description, niveau)
- [ ] Choisir un niveau : le bouton choisi est encadré, l'aide change (ex. « Zone très polluée… » pour Fort)
- [ ] Remplir lieu + description + niveau → « Merci ! Votre signalement a été transmis… », formulaire vidé
- [ ] « Mes signalements » : lieu, date/heure, niveau, description, badge « Nouveau »
- [ ] Compte groupe : même écran (onglet « Signaler »)
- [ ] Association et admin : pas d'onglet « Signaler » ; `/signaler` tapé dans l'adresse → renvoyé vers leur écran
- [ ] Textes longs : retour à la ligne, pas de défilement horizontal

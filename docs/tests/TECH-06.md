# TECH-06 — Interface mobile-first

**Critère d'acceptation :** parcours complet utilisable sur téléphone.
**Statut :** à valider par le PO

## Vérifications automatisées
- [x] `db/tests/TECH-06.test.ts` : manifest (nom, `standalone`, `start_url`, couleurs), icônes 192/512 (+ maskable) et 180 (Apple) aux bonnes dimensions, manifest déclaré dans `index.html`, service worker présent
- [x] Audit de tous les écrans de chaque rôle à **360 et 390 px** (Chrome) : aucun défilement horizontal, champs en 16 px (pas de zoom iOS), zones tactiles ≥ 44 px (5 liens corrigés : logo BAP, « Créer un compte », « Se connecter », « Annuler », « Voir les actions à venir »)
- [x] Build de production (`npm run preview`) : service worker actif, manifest et icônes servis, fichiers mis en cache pour le hors-ligne
- [x] Parcours complet réalisé par les seuls écrans, à 390 px, sur le build de production : association publie une action du jour → citoyen crée son compte → trouve l'action → s'inscrit → « Inscriptions » → saisit le code → points + niveau sur le profil → signale une zone → se déconnecte

## Checklist manuelle — sur un vrai téléphone
Lancer `npm run dev -- --host` (ou `npm run build && npm run preview -- --host`), ouvrir l'adresse réseau affichée sur le téléphone (même Wi-Fi).
- [ ] Accueil lisible sans zoom ; boutons faciles à toucher au pouce
- [ ] Créer un compte citoyen : le clavier « email » apparaît pour l'email ; le formulaire reste visible au-dessus du clavier
- [ ] Liste des actions → détail → « Je m'inscris » en un toucher
- [ ] Onglets « Actions · Inscriptions · Signaler · Profil » utilisables d'une main
- [ ] Jour J : saisie du code (majuscules automatiques), validation, points et niveau sur le profil
- [ ] Signaler une zone : choix du niveau au doigt, envoi
- [ ] Association : publier une action (sélecteurs de date et d'heure natifs), voir les inscrits et le code, marquer un signalement « traité »
- [ ] Rotation paysage : rien ne se chevauche
- [ ] iPhone à encoche : l'en-tête ne passe pas sous la barre d'état

## Installation (PWA) — sur ordinateur
- [ ] `npm run build && npm run preview`, ouvrir http://localhost:4173 dans Chrome → icône « Installer » → l'app s'ouvre dans sa propre fenêtre avec l'icône BAP
- [ ] Couper le serveur `preview`, rouvrir l'app installée → elle s'affiche toujours (hors ligne), avec ses données
- [ ] Sur téléphone via l'adresse réseau (`http://192.168…`) : pas d'installation possible (le navigateur exige https ou localhost) — limite connue du PoC local

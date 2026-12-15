// TECH-06 : service worker de la PWA (enregistré en production seulement, voir src/main.tsx).
// - pages : réseau d'abord, sinon la page d'accueil en cache (l'app fonctionne hors ligne une fois chargée) ;
// - fichiers de build (noms avec empreinte, dont la base PGlite en WASM) : cache d'abord.
// Aucune donnée personnelle ici : les données restent dans IndexedDB.
const CACHE = 'bap-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/manifest.webmanifest', '/favicon.svg'])))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const requete = event.request
  const url = new URL(requete.url)
  if (requete.method !== 'GET' || url.origin !== self.location.origin) return

  if (requete.mode === 'navigate') {
    event.respondWith(
      fetch(requete)
        .then((reponse) => {
          const copie = reponse.clone()
          caches.open(CACHE).then((c) => c.put('/', copie))
          return reponse
        })
        .catch(() => caches.match('/')),
    )
    return
  }

  event.respondWith(
    caches.match(requete).then(
      (enCache) =>
        enCache ??
        fetch(requete).then((reponse) => {
          if (reponse.ok) {
            const copie = reponse.clone()
            caches.open(CACHE).then((c) => c.put(requete, copie))
          }
          return reponse
        }),
    ),
  )
})

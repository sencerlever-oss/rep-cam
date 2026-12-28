// Fichiers de l'app : réseau d'abord (toujours à jour), cache si hors connexion.
// Bibliothèque, modèle et polices : cache d'abord, ils ne changent pas.
const CACHE = 'repcam-v1';
const FIXES = ['cdn.jsdelivr.net', 'storage.googleapis.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const fixe = FIXES.includes(url.hostname);
  if (e.request.method !== 'GET' || (!fixe && url.origin !== location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const garde = await cache.match(e.request);
    if (fixe && garde) return garde;
    try {
      const rep = await fetch(e.request, fixe ? undefined : { cache: 'no-cache' });
      if (rep.ok || rep.type === 'opaque') cache.put(e.request, rep.clone());
      return rep;
    } catch (err) {
      if (garde) return garde;
      throw err;
    }
  })());
});

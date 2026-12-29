const CACHE = 'nfc-saas-v2';
const FICHIERS = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, {cache: 'reload'})))));
});

self.addEventListener('activate', e => e.waitUntil((async () => {
  const noms = await caches.keys();
  await Promise.all(noms.filter(n => n.startsWith('nfc-') && n !== CACHE).map(n => caches.delete(n)));
  await self.clients.claim();
})()));

// Réseau d'abord, cache seulement hors ligne. Les appels Supabase et les CDN ne sont pas interceptés.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const reponse = await fetch(e.request, {cache: 'no-cache'});
      if (reponse.ok) {
        const copie = reponse.clone();
        // Clé sans paramètres : une seule copie de index.html, quelle que soit la carte
        e.waitUntil(caches.open(CACHE).then(c => c.put(url.origin + url.pathname, copie)));
      }
      return reponse;
    } catch (erreur) {
      const secours = await caches.match(e.request, {ignoreSearch: true})
        || (e.request.mode === 'navigate' && await caches.match('./index.html'));
      if (secours) return secours;
      throw erreur;
    }
  })());
});

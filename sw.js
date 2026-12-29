const CACHE = 'nfc-v1';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./index.html','./manifest.json','./icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
// Réseau d'abord ; le cache ne sert que hors ligne. Les appels Supabase ne sont jamais mis en cache.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request, {ignoreSearch: true})));
});

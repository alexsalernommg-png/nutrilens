// Tiene l'app disponibile senza rete. Cambia il numero a ogni nuova versione.
const V = 'nutrilens2-v10';
const FILES = ['./', 'index.html', 'foods.js', 'core.js', 'diet.js', 'plan.js', 'plate.js', 'art.js', 'online.js', 'expiry.js', 'pdf.js', 'ean.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('nutrilens2-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});

// Sentinela Diag v6 — service worker
// Rede primeiro: quando há internet, sempre pega a versão nova do GitHub; sem internet, usa a cópia guardada.
// A cada versão nova, troque o nome do CACHE (ex.: sentinela-v7).
const CACHE = 'sentinela-v6';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icon-192.webp', './icon-512.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(r => {
      if (r && r.ok){ const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return r;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});

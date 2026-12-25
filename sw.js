const CACHE_NAME = 'cuinnuti-pwa-v1';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json'
  // Aggiungi qui eventuali file locali fissi: './style.css', './app.js', ecc.
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Per GitHub API e richieste non GET: vai sempre in rete
  if (request.method !== 'GET' || url.hostname.includes('api.github.com')) {
    return;
  }

  // Per la pagina e i file del sito: prova la rete, se sei offline usa la cache
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
  );
});

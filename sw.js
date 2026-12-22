
const CACHE_PREFIX = 'hem-smksyp2-pwa-';
const CACHE_NAME = CACHE_PREFIX + 'v7-2027';

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './logo smksyp.jpg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './icon-maskable-512.png'
];

const CDN_HOSTS = [
  'cdn.tailwindcss.com',
  'cdnjs.cloudflare.com'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          STATIC_ASSETS.map((asset) =>
            cache.add(asset).catch((err) =>
              console.warn('[SW] Cache gagal:', asset, err)
            )
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) =>
              key.startsWith(CACHE_PREFIX) &&
              key !== CACHE_NAME
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  const sameOrigin = url.origin === self.location.origin;
  const allowedCDN = CDN_HOSTS.includes(url.hostname);

  // Tidak mengganggu Google Apps Script / API luar.
  if (!sameOrigin && !allowedCDN) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && (response.ok || response.type === 'opaque')) {
          const copy = response.clone();

          event.waitUntil(
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch((err) => console.warn('[SW] Cache error:', err))
          );
        }

        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);

        if (cached) return cached;

        if (request.mode === 'navigate') {
          const offline = await caches.match('./index.html');
          if (offline) return offline;
        }

        return Response.error();
      })
  );
});

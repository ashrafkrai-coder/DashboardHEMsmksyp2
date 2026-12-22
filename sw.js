const CACHE_PREFIX = 'hem-smksyp2-pwa-';
const CACHE_NAME = CACHE_PREFIX + 'v4-2027';
const STATIC_ASSETS = [
  './',
  './index.html',
  './dashboard_hem.html',
  './manifest.json',
  './code.js',
  './logo smksyp.jpg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './icon-maskable-512.png'
];
const CDN_HOSTS = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // Disimpan satu demi satu supaya satu fail yang hilang tidak menggagalkan pemasangan.
      .then((cache) => Promise.all(STATIC_ASSETS.map((asset) => cache.add(asset).catch(() => console.warn('[SW] Tidak dapat cache:', asset)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Rangkaian dahulu supaya kemas kini terus kelihatan; cache digunakan apabila luar talian.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  // Data Google Apps Script tidak disentuh atau disimpan.
  if (url.origin !== location.origin && !CDN_HOSTS.includes(url.hostname)) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && (response.ok || response.type === 'opaque')) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      })
  );
});

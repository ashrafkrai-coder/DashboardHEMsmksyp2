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

const CDN_HOSTS = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // Cache setiap aset secara berasingan supaya satu fail yang tiada
      // tidak menggagalkan pemasangan Service Worker.
      .then((cache) => Promise.all(
        STATIC_ASSETS.map((asset) =>
          cache.add(asset).catch(() =>
            console.warn('[SW] Tidak dapat cache:', asset)
          )
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// Network-first: dapatkan versi terkini apabila talian tersedia,
// gunakan cache sebagai fallback apabila luar talian.
self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isAllowedCdn = CDN_HOSTS.includes(url.hostname);

  // Jangan cache API atau kandungan daripada domain luar yang tidak dibenarkan.
  // Permintaan Google Apps Script kekal tidak disentuh.
  if (!isSameOrigin && !isAllowedCdn) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && (response.ok || response.type === 'opaque')) {
          const responseToCache = response.clone();

          event.waitUntil(
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(request, responseToCache))
              .catch((error) => console.warn('[SW] Gagal mengemas kini cache:', error))
          );
        }

        return response;
      })
      .catch(async () => {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) return cachedResponse;

        if (request.mode === 'navigate') {
          const offlinePage = await caches.match('./index.html');
          if (offlinePage) return offlinePage;
        }

        return Response.error();
      })
  );
});
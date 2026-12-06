/**
 * Service worker for the Mihrab Connect Board (mihraboard).
 *
 * Purpose: the TV board must keep working when the mosque Wi-Fi drops.
 * After one online visit, the app shell and the last fetched board data
 * are cached on the device, so the page loads offline.
 *
 * Strategy:
 * - Navigation (/, /#/admin, ...): network-first, fall back to cached index.html.
 * - Same-origin static assets (JS/CSS/images/fonts): stale-while-revalidate.
 * - Supabase REST GET (board data): network-first, fall back to the last
 *   cached response. Writes (POST/PATCH/DELETE) and Auth are network-only.
 * - Google Fonts: cache-first.
 *
 * Bump CACHE_NAME on every service-worker change so old caches are dropped.
 */
const CACHE_NAME = 'mihraboard-v1';
const SUPABASE_HOST = 'knmvorvgniunortrskuy.supabase.co';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = (await cache.match(request)) || (fallbackUrl ? await cache.match(fallbackUrl) : undefined);
    if (cached) return cached;
    throw error;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  return cached || network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return; // writes & auth stay network-only
  const url = new URL(request.url);

  // Board data from Supabase: fresh when online, last copy when offline.
  if (url.hostname === SUPABASE_HOST && url.pathname.startsWith('/rest/v1/')) {
    event.respondWith(networkFirst(request));
    return;
  }

  // App navigation: fresh when online, cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, '/index.html'));
    return;
  }

  // Own static assets + Google Fonts: serve cache, refresh in background.
  if (
    url.origin === self.location.origin ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(staleWhileRevalidate(request));
  }
});

// The Lamplight family app's service worker. It keeps a copy of the app so it opens without a signal, and nothing else: the app talks to
// no server, and a game or a set-up arrives after the # of a link, which never reaches this file or the web host.
const CACHE = 'lamplight-2';
const SHELL = ['./', 'lexend.woff2', 'manifest.webmanifest', 'manifest-app.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

// The network first, so a new version of the app is used as soon as there is one; the kept copy when there is no signal.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: true }).then((kept) => kept || caches.match('./'))),
  );
});

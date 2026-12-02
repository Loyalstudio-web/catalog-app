/* Lets the installed admin app open without internet.
   Always tries the network first, so price changes you publish show up straight away. */
const CACHE = 'loyal-v10';
const SHELL = [
  './',
  './index.html',
  './view.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/config.js',
  './js/link.js',
  './js/ui.js',
  './js/admin.js',
  './js/customer.js',
  './assets/img/logo.png',
  './assets/icons/icon-192.png',
  './assets/icons/favicon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((hit) =>
          hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
      )
  );
});

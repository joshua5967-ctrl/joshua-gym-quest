const CACHE_NAME = 'joshua-gym-quest-v11';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.svg', './strength.html', './recovery.html', './index.html?programme=classic'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => ['joshua-gym-quest-v7','joshua-gym-quest-v8','joshua-gym-quest-v9','joshua-gym-quest-v10'].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.open(CACHE_NAME).then(c => c.match(e.request).then(hit => hit || (e.request.mode === 'navigate' && new URL(e.request.url).pathname === new URL('./',self.location.href).pathname ? c.match('./') : Response.error()))))
  );
});
const home = self.registration.scope;
const assets = [
  'guide-en.webmanifest',
  'guide-pl.webmanifest',
  'forum-180.png',
  'forum-192.png',
  'forum-512.png'
].map((path) => home + path);
const prefix = 'roman-forum-3d-';
const name = prefix + 'ff3bf5e4cbdc518a';

self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      // A CDN may serve the old page for a few seconds during publication.
      // Preserve the last working copy unless the whole new edition is present.
      const response = await fetch(home + '?edition=ff3bf5e4cbdc518a', { cache: 'no-store' });
      if (!response.ok) throw new Error('Guide unavailable');
      const bytes = await response.clone().arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
      if (hex !== '6371d8872d0e5865de2640e5f99d3014f9ae1ba5298de5999a136f1f684713b0') throw new Error('Incomplete edition');
      const cache = await caches.open(name);
      await cache.addAll(assets);
      await cache.put(home, response);
      await self.skipWaiting();
    })()
  )
);

self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  )
);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (assets.includes(req.url)) {
    event.respondWith(caches.match(req, { cacheName: name }).then((hit) => hit || fetch(req)));
    return;
  }
  if (req.mode !== 'navigate') return;
  const path = req.url.split('?')[0];
  if (path !== home && path !== home + 'index.html') return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(name);
      const cached = await cache.match(home);
      if (cached && self.navigator.onLine === false) return cached;
      try {
        const res = await fetch(req, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
        if (res.ok || !cached) return res;
      } catch (error) {
        if (!cached) throw error;
      }
      return cached;
    })()
  );
});

// Only the worker actually controlling this window can confirm its offline launch.
self.addEventListener('message', (event) => {
  if (event.data !== 'guide-status' || !event.ports[0]) return;
  event.waitUntil(
    (async () => {
      const response = await caches.match(home, { cacheName: name });
      event.ports[0].postMessage(response?.ok ? name : null);
    })()
  );
});

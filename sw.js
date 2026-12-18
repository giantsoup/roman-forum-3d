const home = self.registration.scope;
const prefix = 'roman-forum-3d-';
const name = prefix + 'e5bb8f630c9f0220';

self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      // A CDN may serve the old page for a few seconds during publication.
      // Preserve the last working copy unless the whole new edition is present.
      const response = await fetch(home + '?edition=e5bb8f630c9f0220', { cache: 'no-store' });
      if (!response.ok) throw new Error('Guide unavailable');
      const bytes = await response.clone().arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
      if (hex !== '832d387ffd63b5c047079a84e6c643d105d26a3dabcc0d09e0684fb711cbccbc') throw new Error('Incomplete edition');
      const cache = await caches.open(name);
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
  if (req.mode !== 'navigate' || req.method !== 'GET') return;
  const path = req.url.split('?')[0];
  if (path !== home && path !== home + 'index.html') return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(name);
      const cached = await cache.match(home);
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

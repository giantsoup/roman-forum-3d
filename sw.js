const home = self.registration.scope;
const assets = [
  'update.html',
  'guide-en.webmanifest',
  'guide-pl.webmanifest',
  'forum-180.png',
  'forum-192.png',
  'forum-512.png'
].map((path) => home + path);
const prefix = 'roman-forum-3d-';

// Existing installations already have a verified page under this key. A new
// worker can take over without replacing it or contacting the guide server.
async function savedGuide() {
  const names = await caches.keys();
  for (const name of names.reverse()) {
    if (!/^roman-forum-3d-[a-f0-9]{16}$/.test(name)) continue;
    const response = await caches.match(home, { cacheName: name });
    if (response?.ok) return { name, response };
  }
}

async function download() {
  const info = await fetch(home + 'guide.json', { cache: 'no-store', signal: AbortSignal.timeout(15000) });
  if (!info.ok) throw new Error('Edition unavailable');
  const { version, sha256 } = await info.json();
  if (!/^[a-f0-9]{16}$/.test(version) || !/^[a-f0-9]{64}$/.test(sha256)) throw new Error('Invalid edition');
  const name = prefix + version;
  if ((await savedGuide())?.name === name) return 'current';

  const signal = AbortSignal.timeout(180000);
  const response = await fetch(home + '?edition=' + version, { cache: 'no-store', signal });
  if (response.status !== 200) throw new Error('Guide unavailable');
  const bytes = await response.clone().arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  if (hex !== sha256) throw new Error('Incomplete edition');

  // The page is the commit point. A failed download or quota error must leave
  // the previous edition usable, including while a manual update is underway.
  const cache = await caches.open(name);
  try {
    await cache.addAll(assets.map((url) => new Request(url, { signal })));
    await cache.put(home, response);
  } catch (error) {
    await caches.delete(name);
    throw error;
  }
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== name) await caches.delete(key);
  }
  return 'saved';
}

let pending;
function saveGuide() {
  return (pending ??= download().finally(() => {
    pending = null;
  }));
}

self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const path = req.url.split('?')[0];
  const guide = req.mode === 'navigate' && (path === home || path === home + 'index.html');
  if (!guide && !assets.includes(path)) return;
  event.respondWith(
    (async () => {
      const saved = await savedGuide();
      if (saved) {
        if (guide) return saved.response;
        const asset = await caches.match(path, { cacheName: saved.name });
        if (asset) return asset;
      }
      return fetch(req);
    })()
  );
});

self.addEventListener('message', (event) => {
  const port = event.ports[0];
  if (!port) return;
  if (event.data === 'supports-update') {
    port.postMessage(true);
  } else if (event.data === 'guide-status') {
    event.waitUntil(savedGuide().then((saved) => port.postMessage(saved?.name || null)));
  } else if (event.data === 'save-guide' || event.data === 'update-guide') {
    event.waitUntil(
      (async () => {
        try {
          if (event.data === 'save-guide' && (await savedGuide())) return port.postMessage('current');
          port.postMessage(await saveGuide());
        } catch {
          port.postMessage('failed');
        }
      })()
    );
  }
});

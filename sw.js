// Offline cache for the app shell. Bump V when the app files change.
const V = 'darun-v8';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'fonts/bricolage.woff2', 'fonts/figtree.woff2', 'fonts/archivo.woff2',
  'media/intro-a.mp4', 'media/intro-b.mp4', 'media/celebrate-a.mp4', 'media/celebrate-b.mp4',
  'media/intro-a.mp3', 'media/intro-b.mp3', 'media/celebrate-a.mp3', 'media/celebrate-b.mp3'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Serve from the cache first so the app opens with no signal, and refresh the cache in the background when online.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.headers.has('range')) return; // partial requests go straight to the network
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    return res || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }));
});

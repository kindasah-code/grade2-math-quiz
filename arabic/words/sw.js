// Bump this version when shipping edits to the app shell or the word bank.
const PREFIX = 'grade2-arabic-words-';
const CACHE = PREFIX + 'v2';
const base = self.registration.scope;
const files = [
  './', 'style.css?v=4', 'study.js?v=2', 'words.js', 'pwa.js?v=2', 'garden.svg',
  'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'
].map(file => new URL(file, base).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(files.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(name => name.startsWith(PREFIX) && name !== CACHE);
    await Promise.all(old.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(base)) return;
  const clean = new URL(request.url);
  clean.search = clean.hash = '';
  const page = clean.href === base || clean.href === base + 'index.html';
  const key = page ? base : request.url;
  if (!files.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(key);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && !response.redirected) {
      try { await cache.put(key, response.clone()); } catch { /* Storage full. */ }
    }
    return response;
  })());
});

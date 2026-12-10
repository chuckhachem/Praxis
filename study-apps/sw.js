/* Offline support for Dodo's Apps.
   Pages are fetched fresh when online (so updates show up at once) and served
   from the cache when offline. Libraries and fonts from other sites are cached
   on first use. "Save all apps for offline" on the home page caches every app. */
const SHELL_CACHE = 'dodo-shell-v1';
const PAGES_CACHE = 'dodo-pages-v1';
const LIBS_CACHE = 'dodo-libs-v1';
const KEEP = [SHELL_CACHE, PAGES_CACHE, LIBS_CACHE];

const ROOT = new URL('./', self.location).href;
const APPS = [
  'psychiatry-mastery/',
  'clinical-judgment-trainer/',
  'psychiatric-drug-reference/',
  'cognitive-distortions-trainer/',
  'dsm5-diagnosis-trainer/',
  'defense-mechanisms-trainer/',
  'lu-m1-clinical-psychology/',
  'm1-exam-question-bank/',
  'chemistry-physics-foundations/'
];
const SHELL = [
  'index.html', 'manifest.webmanifest', 'assets/shell.js', 'assets/icon.svg',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/apple-touch-icon.png'
].map(p => ROOT + p);
const LIB_HOSTS = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'unpkg.com', 'cdn.jsdelivr.net'];
const NETWORK_TIMEOUT_MS = 4000;

// One cache key per page: drop query and hash, and treat "folder/" as "folder/index.html".
function pageKey(url) {
  const u = new URL(url);
  u.search = ''; u.hash = '';
  if (u.pathname.endsWith('/')) u.pathname += 'index.html';
  return u.href;
}

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL_CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('dodo-') && !KEEP.includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const key = pageKey(request.url);
  const cache = await caches.open(PAGES_CACHE);
  const network = fetch(request).then(res => {
    if (res && res.ok) cache.put(key, res.clone());
    return res;
  });
  const cached = (await cache.match(key)) || (await caches.match(key, { cacheName: SHELL_CACHE }));
  if (!cached) return network;
  // Online: wait a few seconds for the fresh copy. Offline or slow: use the saved one.
  const timeout = new Promise(resolve => setTimeout(() => resolve(cached), NETWORK_TIMEOUT_MS));
  return Promise.race([network.catch(() => cached), timeout]);
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request).then(res => {
    if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone());
    return res;
  }).catch(() => cached);
  return cached || network;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (request.url.startsWith(ROOT)) {
    const isPage = request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
    event.respondWith(isPage ? networkFirst(request) : staleWhileRevalidate(request, SHELL_CACHE));
    return;
  }
  if (LIB_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request, LIBS_CACHE));
  }
});

// Save every app for offline use, reporting progress back to the page.
async function cacheAllApps(port) {
  const pages = await caches.open(PAGES_CACHE);
  const libs = await caches.open(LIBS_CACHE);
  let done = 0, failed = 0;
  for (const app of APPS) {
    const url = ROOT + app + 'index.html';
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      const html = await res.clone().text();
      await pages.put(pageKey(url), res);
      // Also save the libraries and stylesheets the page loads from other sites.
      const links = [...html.matchAll(/(?:src|href)="(https:\/\/[^"]+)"/g)].map(m => m[1])
        .filter(h => LIB_HOSTS.includes(new URL(h).hostname));
      for (const link of links) {
        if (await libs.match(link)) continue;
        try { await libs.put(link, await fetch(link, { mode: 'no-cors' })); } catch (e) { /* fonts fall back to system fonts */ }
      }
    } catch (e) { failed++; }
    done++;
    if (port) port.postMessage({ type: 'progress', done, total: APPS.length, failed });
  }
  if (port) port.postMessage({ type: 'done', total: APPS.length, failed });
}

async function offlineStatus(port) {
  const pages = await caches.open(PAGES_CACHE);
  const saved = [];
  for (const app of APPS) if (await pages.match(ROOT + app + 'index.html')) saved.push(app);
  port.postMessage({ type: 'status', saved, total: APPS.length });
}

self.addEventListener('message', event => {
  const port = event.ports && event.ports[0];
  if (!event.data) return;
  if (event.data.type === 'cache-all') event.waitUntil(cacheAllApps(port));
  if (event.data.type === 'status' && port) event.waitUntil(offlineStatus(port));
});

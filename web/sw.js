// OFFLINE ENGINE. Change VERSION whenever the app files change: phones then offer an "Update" button.
const VERSION = '6.2.0', CACHE = 'dukaan-' + VERSION;
const SHELL = ['/', '/manifest.webmanifest', '/web/styles.css', '/web/icons/icon-192-v2.png', '/web/icons/icon-512-v2.png', '/web/icons/logo.png',
  '/web/js/main.js', '/web/js/store.js', '/web/js/views.js', '/web/js/voice.js', '/web/js/i18n.js',
  '/core/lexicon.js', '/core/numbers.js', '/core/parser.js', '/core/ledger.js', '/core/plans.js', '/core/report.js', '/core/validate.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))));          // waits for the user to tap "Update"
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;       // data always goes to the server
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(r.mode === 'navigate' ? '/' : r, { ignoreSearch: true })) || fetch(r).catch(() => new Response('Offline', { status: 503 }))));
});

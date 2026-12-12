/* Drawing: simpanan supaya aplikasi tetap bisa dibuka tanpa internet */
const C = 'drawing-v1';
const FILES = ['./', 'index.html', 'app.js', 'img.js', 'samples.js', 'worker.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'jakarta-400.woff2', 'jakarta-500.woff2', 'jakarta-600.woff2', 'jakarta-700.woff2', 'stencil-800.woff2', 'FONT-LICENSE.txt'];

// hanya membersihkan simpanan lama milik Drawing; aplikasi lain di alamat yang sama tidak disentuh
const clean = () => caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k.startsWith('drawing')).map(k => caches.delete(k)))).catch(() => {});

// kalau ada file simpanan yang hilang (misalnya terhapus oleh aplikasi lain), ambil lagi saat ada internet
const heal = () => caches.open(C).then(c => c.keys().then(ks => {
  const have = new Set(ks.map(r => new URL(r.url).pathname));
  const miss = FILES.filter(f => !have.has(new URL(f, self.location).pathname));
  return Promise.all(miss.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {})));
})).catch(() => {});

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(clean().then(() => self.clients.claim())); });

const fromCache = req => caches.open(C).then(c => c.match(req, { ignoreSearch: true }));
const store = (req, res) => { if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(C).then(c => c.put(req, copy)).catch(() => {}); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  const nav = req.mode === 'navigate';
  const fresh = nav || /\.(html|js|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (fresh) {
    // utamakan versi terbaru dari internet, kalau lambat atau tanpa internet pakai simpanan
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => (nav ? fromCache('index.html') : fromCache(req)).then(r => r || fromCache(req)).then(r => r || (nav ? fromCache('./') : null));
      const timer = setTimeout(() => { fallback().then(r => { if (r && !done) { done = true; resolve(r); } }); }, 4000);
      fetch(req).then(res => {
        clearTimeout(timer); store(nav ? new Request('index.html') : req, res.clone());
        if (!done) { done = true; resolve(res); }
      }).catch(() => {
        clearTimeout(timer);
        fallback().then(r => { if (!done) { done = true; resolve(r || new Response('Tidak ada internet', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })); } });
      });
    }));
    if (nav) e.waitUntil(clean().then(heal));
    return;
  }
  // huruf dan gambar: pakai simpanan dulu
  e.respondWith(fromCache(req).then(r => r || fetch(req).then(res => store(req, res))));
});

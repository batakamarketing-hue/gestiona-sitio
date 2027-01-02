/* Service worker de "Conquista tu riqueza": guarda los archivos del juego para que abra rápido y funcione
   con mala señal. El ranking (servidor, /api/) siempre va por internet. Cambia VERSION cuando subas archivos nuevos. */
const VERSION = 'gtr-2027-01-02f';
const ARCHIVOS = ['./', 'index.html', 'engine.js', 'icons.js', 'config.js', 'manifest.webmanifest', 'portada.webp', 'moneda.webp',
  'ejecutivo.webp', 'estudiante.webp', 'emprendedora.webp', 'comerciante.webp', 'mama.webp', 'independiente.webp', 'littlecoin.webp', 'mrgold.webp', 'sharkboss.webp', 'g/fondo-borroso.webp', 'g/portada2.webp', 'g/monedas-apiladas.webp', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return; // ranking y CDN: directo a internet
  if (e.request.mode === 'navigate' || /\.(html|js|webmanifest)$/.test(u.pathname)) {
    // Primero internet (para que siempre tengas la versión nueva); si no hay señal, lo guardado
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return res; })));
  }
});

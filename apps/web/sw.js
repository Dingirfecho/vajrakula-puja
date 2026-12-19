// Funciona sin conexión: guarda la página y los textos al instalarse, y cada
// imagen o tipografía la primera vez que se ve.
const VERSION = 'pujas-v1';
const SHELL = [
  './', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest',
  'assets/dharmachakra.svg', 'assets/icon-192.png', 'assets/icon-512.png',
  'data/base.js', 'data/quiz.js', 'data/en.js', 'data/es.js', 'data/pt.js', 'data/fr.js',
  'data/de.js', 'data/el.js', 'data/hi.js', 'data/zh.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isImage = /\/assets\/images\//.test(url.pathname) || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (isImage) {
    // Imágenes y tipografías: primero la copia guardada.
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(req, copy));
      return res;
    })));
  } else if (url.origin === location.origin) {
    // Página y datos: primero la red (para recibir cambios), y si no hay conexión, la copia.
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
  }
});

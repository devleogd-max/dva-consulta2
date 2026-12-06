/* Guarda o app no aparelho para abrir rápido e sem internet.
   Os dados do rebanho NÃO passam por aqui: vêm da planilha e ficam na memória do app. */
const V = 'dva-consulta-v2';
const BASE = ['./', 'index.html', 'config.js', 'manifest.json', 'logo.jpg', 'icon-192.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'dva-fotos').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || /script\.google(usercontent)?\.com$/.test(u.hostname)) return;
  const pagina = e.request.mode === 'navigate' || /\/(index\.html|config\.js)?$/.test(u.pathname) && u.origin === location.origin;
  if (pagina) {   // página e configuração: tenta a versão nova, senão usa a guardada
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request.mode === 'navigate' ? 'index.html' : e.request, c)); return r; })
      .catch(() => caches.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => {
    if (r.ok && (u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); }
    return r;
  })));
});

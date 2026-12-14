// NEX: guarda a tela para abrir rápido; os números sempre vêm da internet
const C = 'nex-v6', BASE = ['nex.html', 'nex.webmanifest', 'nex-192.png', 'nex-512.png', 'nex-logo.webp', 'nex-marca.webp'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).catch(() => { })); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nex-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !BASE.some(b => u.pathname.endsWith('/' + b))) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request))); });
// toque no aviso de venda nova ou meta batida abre o NEX
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const w = l.find(c => c.url.includes('nex')); return w ? w.focus() : self.clients.openWindow('nex.html'); })); });

/* Base Achats LAB — ouverture de l'application avec un réseau faible ou absent.
   La page est TOUJOURS demandée au serveur d'abord : une nouvelle version est donc visible dès la mise en ligne.
   Les données Firebase ne sont jamais mises en cache ici. */
const CACHE = 'achats-lab-1';
const COQUE = ['./', 'manifest.webmanifest', 'favicon.svg', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
const LIBRAIRIES = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|fonts\.(googleapis|gstatic)\.com\/|cdnjs\.cloudflare\.com\/)/;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(COQUE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('achats-lab-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const garder = (cle, rep) => { if (rep && rep.ok) { const copie = rep.clone(); return caches.open(CACHE).then(c => c.put(cle, copie)).catch(() => {}).then(() => rep); } return rep; };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const local = new URL(r.url).origin === self.location.origin;
  if (r.mode === 'navigate' && local) {
    e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(rep => garder('./', rep)).catch(() => caches.match('./').then(x => x || Response.error())));
  } else if (local) {
    e.respondWith(fetch(r).then(rep => garder(r, rep)).catch(() => caches.match(r).then(x => x || Response.error())));
  } else if (LIBRAIRIES.test(r.url)) {
    e.respondWith(caches.match(r).then(x => x || fetch(r.url, { mode: 'cors', credentials: 'omit' }).then(rep => garder(r, rep))));
  }
});

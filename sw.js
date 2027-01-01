// کش ساده تا برنامه بدون اینترنت هم باز شود
const C = 'english-coach-v33';
const FILES = ['./', 'index.html', 'style.css', 'fill-data.js', 'fill.js', 'data.js', 'lessons2a.js', 'lessons2b.js', 'lessons2c.js', 'deck-content.js', 'stories.js', 'app.js', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});

// یادآور هوشمند: اگر ساعت قرار گذشته و هدف امروز انجام نشده، یک بار در روز اعلان بده
self.addEventListener('periodicsync', e => { if (e.tag === 'remind') e.waitUntil(remind()); });
async function remind() {
  const cache = await caches.open(C), res = await cache.match('reminder-state'); if (!res) return;
  const st = await res.json(), now = new Date(), p = n => String(n).padStart(2, '0');
  const today = now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate());
  const [h, m] = st.time.split(':').map(Number);
  if (!st.on || st.met && st.day === today || now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  if (st.notified === today) return;
  await cache.put('reminder-state', new Response(JSON.stringify(Object.assign(st, { notified: today }))));
  const fa = n => Number(n).toLocaleString('fa-IR');
  const body = st.streak > 0 ? `رکوردت ${fa(st.streak)} روزه است؛ فقط ۵ دقیقه کافی است.` : `ساعت قرارت رسیده (${st.cue}). فقط ۵ دقیقه شروع کن.`;
  await self.registration.showNotification('مربی انگلیسی', { body, tag: 'daily', lang: 'fa', dir: 'rtl', icon: 'icon-192.png' });
}
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./'))); });

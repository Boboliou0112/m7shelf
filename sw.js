// 讓 M7 書櫃在沒網路時也能打開（先抓網路上的新版，失敗才用快取）
var CACHE = 'm7shelf-v2';
var FILES = ['./', 'index.html', 'peerjs.min.js', 's2t.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // cache:'no-cache'：每次都向 GitHub 確認有沒有新版（沒變就很快），更新上傳後重新整理就能看到
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (r) {
    var copy = r.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    return r;
  }).catch(function () { return caches.match(e.request); }));
});

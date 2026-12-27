// Service worker PreOp Solo: tidak menyimpan data pasien. Dipakai untuk pemasangan aplikasi dan notifikasi.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () {});

function getPush() {
  return new Promise(function (ok) {
    var r = indexedDB.open('preop', 1);
    r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
    r.onsuccess = function () { var q = r.result.transaction('kv').objectStore('kv').get('push'); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; };
    r.onerror = function () { ok(null); };
  });
}
self.addEventListener('push', function (e) {
  e.waitUntil(getPush().then(function (v) {
    if (!v || !v.sid) return [];
    return fetch(v.url + '?n=' + encodeURIComponent(v.sid), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { return (j && j.list) || []; }).catch(function () { return []; });
  }).then(function (list) {
    if (!list.length) list = [{ t: 'PreOp Solo', b: 'Ada pembaruan. Buka aplikasi untuk melihat.' }];
    return Promise.all(list.slice(-4).map(function (n, i) {
      return self.registration.showNotification(n.t || 'PreOp Solo', { body: n.b || '', icon: 'icon-192.png', badge: 'favicon.png', tag: 'preop-' + Date.now() + '-' + i });
    }));
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow('./');
  }));
});

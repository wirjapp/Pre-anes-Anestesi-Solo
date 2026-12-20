// Service worker minimal: tidak menyimpan data pasien, hanya agar aplikasi bisa dipasang.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () {});

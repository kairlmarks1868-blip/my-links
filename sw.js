// ইনস্টলযোগ্য অ্যাপের জন্য ন্যূনতম service worker (কিছু cache করে না)
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () {});

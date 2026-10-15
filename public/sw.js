// Progressive Web App Service Worker
const CACHE_NAME = 'next-pwa-v1';
const STATIC_ASSETS = [
  '/',
  '/favicon.ico',
  '/pwa/icon-192x192.png',
  '/pwa/icon-512x512.png',
  '/pwa/badge.png',
  '/pwa/icon.png',
  '/pwa/apple-touch-icon.png',
];

// Install: pre-cache core assets & activate immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[SW] Cache addAll skipped non-critical files:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate: clean up outdated caches & claim clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Push notifications: receive push events and display notifications
self.addEventListener('push', (event) => {
  if (!event.data) return;

  let data;
  try {
    data = event.data.json();
  } catch {
    data = {
      title: 'PWA Notification',
      body: event.data.text(),
    };
  }

  const options = {
    body: data.body || 'You have a new update.',
    icon: data.icon || '/pwa/icon-192x192.png',
    badge: data.badge || '/pwa/badge.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 'next-pwa-push',
      url: data.url || '/',
    },
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Next.js PWA', options)
  );
});

// Notification click: open or focus window
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url === targetUrl && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      })
  );
});

'use strict';

const CACHE_NAME = 'tikshov-guide-v3';
/* קבצי הליבה של האפליקציה - תמיד קודם רשת, כדי שעדכונים יגיעו מיד ולא יתקעו על גרסה ישנה מהמטמון */
const APP_SHELL = ['/', '/index.html', '/styles.css', '/script.js', '/manifest.json'];
const PRECACHE_URLS = [
  './',
  './index.html',
  './styles.css',
  './script.js',
  './manifest.json',
  './icons/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isAppShell = request.mode === 'navigate' ||
    (url.origin === self.location.origin && APP_SHELL.includes(url.pathname));

  if (isAppShell) {
    /* קבצי ליבה: רשת קודם, כדי שכל עדכון שדוחפים יגיע מיד; מטמון רק כשאין אינטרנט */
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  /* שאר הקבצים (תמונות, גופן אייקונים מה-CDN): מטמון קודם למהירות, עדכון ברקע */
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

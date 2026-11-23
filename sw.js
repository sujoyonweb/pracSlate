const CACHE_NAME = 'pracslate-v1.0.1';

// We map out every single file from your screenshot
const APP_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  
  // CSS
  './css/variables.css',
  './css/main.css',
  './css/components.css',
  
  // JavaScript
  './js/storage.js',
  './js/state.js',
  './js/calcPracEngine.js',
  './js/insightEngine.js',
  './js/timer.js',
  './js/stopwatch.js',
  './js/ui.js',
  './js/app.js',
  
  // Assets & Icons
  './assets/favicon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon.svg',
  
  // Fonts
  './assets/fonts/inter-v20-latin-500.woff2',
  './assets/fonts/inter-v20-latin-600.woff2',
  './assets/fonts/inter-v20-latin-regular.woff2',
  './assets/fonts/jetbrains-mono-v24-latin-500.woff2',
  './assets/fonts/jetbrains-mono-v24-latin-700.woff2',
  './assets/fonts/jetbrains-mono-v24-latin-regular.woff2'
];

// 1. Install Event: Cache all core assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Caching all app assets');
        return cache.addAll(APP_ASSETS);
      })
      .then(() => self.skipWaiting()) // Forces immediate activation
  );
});

// 2. Activate Event: Clean up old caches if we update the app
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Deleting old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// 3. Fetch Event: Cache-First Strategy for maximum speed
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Return the cached version instantly if it exists
      if (cachedResponse) {
        return cachedResponse;
      }
      // Otherwise, fetch from the network
      return fetch(event.request);
    })
  );
});
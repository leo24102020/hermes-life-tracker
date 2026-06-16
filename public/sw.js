const CACHE_NAME = 'hermes-life-v2';

// Установка SW
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Кэшируем только критичные ресурсы — остальные кэшируются при fetch
      return cache.addAll([
        './',
        './index.html',
        './manifest.json',
        './favicon.svg',
        './icon-192.png',
        './icon-512.png',
      ]);
    })
  );
  self.skipWaiting();
});

// Активация SW — очистка старых кэшей
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Обработка запросов — Network First с фоллбэком на кэш
self.addEventListener('fetch', (e) => {
  // Игнорируем не-GET и внешние запросы (API, аналитика и т.д.)
  if (e.request.method !== 'GET') return;
  
  const url = new URL(e.request.url);
  
  // Игнорируем внешние запросы (Supabase, Gemini, Google Fonts CDN)
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        // Кэшируем успешные ответы
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, clone);
          });
        }
        return res;
      })
      .catch(() => {
        return caches.match(e.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          // SPA-фоллбэк: для навигации всегда отдаём index.html
          if (e.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Оффлайн: ресурс не найден в кэше.', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({ 'Content-Type': 'text/plain; charset=utf-8' })
          });
        });
      })
  );
});

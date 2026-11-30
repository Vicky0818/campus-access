// Service worker template. vite.config.js copies this file to dist/sw.js at build time and
// replaces the two placeholders below with the real cache name and file list.
//
// Job of the service worker: keep a copy of the APP FILES (HTML, JS, CSS, icons) in Cache Storage,
// so the app opens with no network. The user's RECORDS are not here; they are in IndexedDB.

const CACHE_NAME = '__CACHE_NAME__' // e.g. "campus-shell-3f9a1c..." (changes with every new build)
const ASSETS = ['__ASSETS__'] // every file produced by `npm run build`

// 1. INSTALL: download and cache every app file for this version.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)))
})

// 2. ACTIVATE: delete caches from older versions, then take control of open pages.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        const oldCaches = keys.filter((key) => key.startsWith('campus-shell-') && key !== CACHE_NAME)
        return Promise.all(oldCaches.map((key) => caches.delete(key)))
      })
      .then(() => self.clients.claim()),
  )
})

// The page sends this message when the user presses "Reload to update".
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
})

// 3. FETCH: answer requests from the cache first ("cache first"), fall back to the network.
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return

  if (event.request.mode === 'navigate') {
    // Opening the app (any page address) always returns the cached index.html.
    event.respondWith(
      caches
        .open(CACHE_NAME)
        .then((cache) => cache.match('/index.html'))
        .then((cached) => cached || fetch(event.request)),
    )
  } else if (ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches
        .open(CACHE_NAME)
        .then((cache) => cache.match(url.pathname))
        .then((cached) => cached || fetch(event.request)),
    )
  }
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { createHash } from 'node:crypto'

// Generate a service worker from the exact production assets: no development files.
function offlineWorker() {
  let output
  return {
    name: 'campus-offline-worker', apply: 'build',
    configResolved(config) { output = resolve(config.root, config.build.outDir) },
    closeBundle() {
      function filesAt(folder) { return readdirSync(folder, { withFileTypes: true }).flatMap((item) => item.isDirectory() ? filesAt(resolve(folder, item.name)) : [resolve(folder, item.name)]) }
      const files = filesAt(output).filter((file) => !file.endsWith('sw.js'))
      const hash = createHash('sha256'); files.forEach((file) => hash.update(readFileSync(file)))
      const version = `campus-shell-${hash.digest('hex').slice(0, 12)}`
      const urls = files.map((file) => '/' + relative(output, file).replaceAll('\\', '/'))
      writeFileSync(resolve(output, 'sw.js'), `
const CACHE = ${JSON.stringify(version)};
const ASSETS = ${JSON.stringify(urls)};
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS))); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('campus-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('message', event => { if (event.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    // Use one coherent cached app version; updates activate only after user confirmation.
    event.respondWith(caches.open(CACHE).then(cache => cache.match('/index.html')).then(response => response || fetch(event.request)));
  } else if (ASSETS.includes(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(url.pathname)).then(response => response || fetch(event.request)));
  }
});
`)
    },
  }
}
export default defineConfig({ plugins: [react(), offlineWorker()] })

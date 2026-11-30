import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { createHash } from 'node:crypto'

// List every file inside a folder, including sub-folders.
function listFiles(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((item) => {
    const path = resolve(folder, item.name)
    return item.isDirectory() ? listFiles(path) : [path]
  })
}

// Small Vite plugin: after `npm run build`, create dist/sw.js from service-worker/sw-template.js.
// - The asset list is taken from the real build output, so every needed file is cached.
// - The cache name contains a hash of the files, so each new build gets a new cache version.
function offlineServiceWorker() {
  let root
  let outDir

  return {
    name: 'campus-offline-service-worker',
    apply: 'build', // not used by the dev server
    configResolved(config) {
      root = config.root
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const files = listFiles(outDir).filter((file) => !file.endsWith('sw.js'))
      const urls = files.map((file) => '/' + relative(outDir, file).replaceAll('\\', '/'))

      const hash = createHash('sha256')
      files.forEach((file) => hash.update(readFileSync(file)))
      const cacheName = `campus-shell-${hash.digest('hex').slice(0, 12)}`

      const template = readFileSync(resolve(root, 'service-worker/sw-template.js'), 'utf8')
      const worker = template
        .replace("'__CACHE_NAME__'", JSON.stringify(cacheName))
        .replace("['__ASSETS__']", JSON.stringify(urls))
      writeFileSync(resolve(outDir, 'sw.js'), worker)
    },
  }
}

export default defineConfig({
  plugins: [react(), offlineServiceWorker()],
})

import { useEffect, useState } from 'react'

// Custom hook: registers the service worker (production build only) and reports:
// - offlineReady: the app files are cached, so the app can open without a network.
// - updateReady: a new version has been downloaded and is waiting.
// The new version is NOT switched on automatically, so the user never loses a half-typed form.
export function useServiceWorker() {
  const [offlineReady, setOfflineReady] = useState(false)
  const [waitingWorker, setWaitingWorker] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    // The development server (npm run dev) has no sw.js; only `npm run build` creates it.
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    let ignore = false

    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        if (ignore) return
        if (registration.waiting) setWaitingWorker(registration.waiting)

        // A new version was found while the app is open.
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing
          worker?.addEventListener('statechange', () => {
            const isUpdate = navigator.serviceWorker.controller !== null
            if (!ignore && worker.state === 'installed' && isUpdate) setWaitingWorker(worker)
          })
        })

        return navigator.serviceWorker.ready
      })
      .then(() => {
        if (!ignore) setOfflineReady(true)
      })
      .catch(() => {
        if (!ignore) setFailed(true)
      })

    return () => {
      ignore = true
    }
  }, [])

  // Called when the user presses "Reload to update".
  function applyUpdate() {
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), {
      once: true,
    })
    waitingWorker.postMessage({ type: 'SKIP_WAITING' })
  }

  return { offlineReady, updateReady: waitingWorker !== null, applyUpdate, failed }
}

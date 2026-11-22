import { useEffect, useState } from 'react'
export default function AppStatus() {
  const [online, setOnline] = useState(navigator.onLine)
  const [install, setInstall] = useState(null)
  const [offlineReady, setOfflineReady] = useState(false)
  const [waiting, setWaiting] = useState(null)
  const [note, setNote] = useState('')
  useEffect(() => {
    const onNetwork = () => setOnline(navigator.onLine)
    const onInstall = (event) => { event.preventDefault(); setInstall(event) }
    const installed = () => { setInstall(null); setNote('App installed.') }
    window.addEventListener('online', onNetwork); window.addEventListener('offline', onNetwork)
    window.addEventListener('beforeinstallprompt', onInstall); window.addEventListener('appinstalled', installed)
    let alive = true
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((registration) => {
        if (!alive) return
        if (registration.waiting) setWaiting(registration.waiting)
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing
          worker?.addEventListener('statechange', () => {
            if (alive && worker.state === 'installed' && navigator.serviceWorker.controller) setWaiting(worker)
          })
        })
        navigator.serviceWorker.ready.then(() => { if (alive) setOfflineReady(true) })
      }).catch(() => { if (alive) setNote('Offline setup failed. Reconnect and reload to retry.') })
    }
    return () => { alive = false; window.removeEventListener('online', onNetwork); window.removeEventListener('offline', onNetwork); window.removeEventListener('beforeinstallprompt', onInstall); window.removeEventListener('appinstalled', installed) }
  }, [])
  async function installApp() {
    try { await install.prompt(); const choice = await install.userChoice; setNote(choice.outcome === 'accepted' ? 'Installation requested.' : 'You can install later from the browser menu.'); setInstall(null) }
    catch { setInstall(null); setNote('Use the browser menu to install this app.') }
  }
  function updateApp() {
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
    waiting.postMessage({ type: 'SKIP_WAITING' })
  }
  return <section className="app-status" aria-label="App availability">
    <div className="status-row"><span className="badge cleared">{online ? 'Device online' : 'Device offline'}</span><span className="field-note">{offlineReady ? 'App cached for offline use' : import.meta.env.DEV ? 'Development preview · offline install uses production build' : 'Preparing offline access…'}</span>
      {install && <button type="button" onClick={installApp}>Install app</button>}</div>
    <details><summary>Install & privacy</summary><p>Use your browser’s Install app / Add to Home Screen option. On iPhone, open in Safari, tap Share, then Add to Home Screen. First open the deployed HTTPS app online and wait for the offline-ready message.</p><p>Records and photos stay in this browser on this device. Clearing site data removes them. Private browsing and storage pressure may remove data. Export important records. Different browsers, addresses or ports have separate storage.</p><p>Nothing is automatically sent to campus staff. Export a report and photo when you choose to share them.</p></details>
    {waiting && <div className="notice">An update is ready. Save your form first. <button type="button" onClick={updateApp}>Reload to update</button></div>}
    {note && <p role="status">{note}</p>}
  </section>
}

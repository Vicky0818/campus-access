import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { useServiceWorker } from '../hooks/useServiceWorker'
import { useInstallPrompt } from '../hooks/useInstallPrompt'

// Shows network status, offline readiness, install button, update notice and privacy notes.
// All the logic lives in three custom hooks; this component only displays the results.
export default function AppStatus() {
  const online = useOnlineStatus()
  const { offlineReady, updateReady, applyUpdate, failed } = useServiceWorker()
  const { canInstall, install, note } = useInstallPrompt()

  let cacheText = 'Preparing offline access…'
  if (offlineReady) cacheText = 'App cached for offline use'
  else if (import.meta.env.DEV) cacheText = 'Development preview (offline needs the production build)'

  return (
    <section className="app-status" aria-label="App availability">
      <div className="status-row">
        <span className={online ? 'pill online' : 'pill offline'}>
          <span className="dot" aria-hidden="true" />
          {online ? 'Device online' : 'Device offline'}
        </span>
        <span className={offlineReady ? 'pill ready' : 'pill'}>{cacheText}</span>
        {canInstall && (
          <button type="button" className="small" onClick={install}>
            Install app
          </button>
        )}
      </div>

      <details>
        <summary>Install and privacy</summary>
        <p>
          On iPhone, open this site in Safari, tap Share, then Add to Home Screen. On Android or desktop Chrome, use
          Install app. Open the app online once and wait for “App cached for offline use”.
        </p>
        <p>
          Records and photos stay in this browser on this device. Clearing site data removes them, and private browsing
          or low storage may remove them too. Export important records.
        </p>
        <p>Nothing is sent to campus staff automatically. Export a report and photo when you choose to share them.</p>
      </details>

      {updateReady && (
        <div className="notice">
          A new version is ready. Save your form first, then{' '}
          <button type="button" className="small" onClick={applyUpdate}>
            Reload to update
          </button>
        </div>
      )}
      {failed && <p role="status">Offline setup failed. Reconnect and reload to retry.</p>}
      {note && <p role="status">{note}</p>}
    </section>
  )
}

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
  else if (import.meta.env.DEV) cacheText = 'Development preview · offline install uses production build'

  return (
    <section className="app-status" aria-label="App availability">
      <div className="status-row">
        <span className="badge cleared">{online ? 'Device online' : 'Device offline'}</span>
        <span className="field-note">{cacheText}</span>
        {canInstall && (
          <button type="button" onClick={install}>
            Install app
          </button>
        )}
      </div>

      <details>
        <summary>Install & privacy</summary>
        <p>
          Use your browser’s Install app / Add to Home Screen option. On iPhone, open in Safari, tap Share, then Add to
          Home Screen. First open the deployed HTTPS app online and wait for the offline-ready message.
        </p>
        <p>
          Records and photos stay in this browser on this device. Clearing site data removes them. Private browsing and
          storage pressure may remove data. Export important records. Different browsers, addresses or ports have
          separate storage.
        </p>
        <p>Nothing is automatically sent to campus staff. Export a report and photo when you choose to share them.</p>
      </details>

      {updateReady && (
        <div className="notice">
          An update is ready. Save your form first.{' '}
          <button type="button" onClick={applyUpdate}>
            Reload to update
          </button>
        </div>
      )}
      {failed && <p role="status">Offline setup failed. Reconnect and reload to retry.</p>}
      {note && <p role="status">{note}</p>}
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
export function Coordinates({ value }) {
  return value ? <p className="coordinates">{value.latitude.toFixed(6)}, {value.longitude.toFixed(6)}<br />Accuracy: ±{Math.round(value.accuracy)} m · {new Date(value.capturedAt).toLocaleString()}</p> : <p className="field-note">No coordinates attached.</p>
}
export default function LocationInput({ value, onChange, onBusyChange, disabled }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const requestId = useRef(0)
  useEffect(() => () => { requestId.current += 1 }, [])
  function locate() {
    if (!window.isSecureContext || !navigator.geolocation) { setError('Location needs HTTPS (or localhost) and browser support. Enter the location description manually.'); return }
    const request = ++requestId.current
    setBusy(true); onBusyChange(true); setError('')
    navigator.geolocation.getCurrentPosition((position) => {
      if (request !== requestId.current) return
      const { latitude, longitude, accuracy } = position.coords
      onChange({ latitude, longitude, accuracy, capturedAt: new Date(position.timestamp).toISOString() })
      setBusy(false); onBusyChange(false)
    }, (failure) => {
      if (request !== requestId.current) return
      setError(({ 1: 'Location permission denied. You can still describe the location manually.', 2: 'Location unavailable. Try outdoors or describe the location manually.', 3: 'Location timed out. Try again or describe the location manually.' })[failure.code] || 'Could not obtain location.')
      setBusy(false); onBusyChange(false)
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 })
  }
  return <div className="device-block"><h3>Device location <span className="optional">optional</span></h3>
    <p className="field-note">Stand near the barrier before capturing. Accuracy varies; coordinates cannot identify a floor or room.</p>
    <Coordinates value={value} />
    <div className="actions"><button type="button" disabled={disabled || busy} onClick={locate}>{busy ? 'Locating…' : value ? 'Refresh location' : 'Get my location'}</button>
      {busy && <button type="button" onClick={() => { requestId.current += 1; setBusy(false); onBusyChange(false) }}>Cancel location</button>}
      {value && <button type="button" disabled={disabled || busy} onClick={() => onChange(null)}>Remove location</button>}</div>
    {error && <p className="error" role="alert">{error}</p>}
  </div>
}

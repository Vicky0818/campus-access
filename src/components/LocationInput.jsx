import { useEffect, useRef, useState } from 'react'
import Coordinates from './Coordinates'
import { LocateIcon } from './Icons'

// Ask for ONE fresh, accurate position (no continuous tracking).
const LOCATION_OPTIONS = {
  enableHighAccuracy: true, // ask for GPS-level accuracy if the device can
  timeout: 15000, // give up after 15 seconds instead of waiting forever
  maximumAge: 0, // do not reuse an old cached position
}

// GeolocationPositionError codes -> messages the user can act on.
const ERROR_MESSAGES = {
  1: 'Location permission denied. You can still describe the location manually.', // PERMISSION_DENIED
  2: 'Location unavailable. Try outdoors or describe the location manually.', // POSITION_UNAVAILABLE
  3: 'Location timed out. Try again or describe the location manually.', // TIMEOUT
}

// Device API 2: geolocation (navigator.geolocation.getCurrentPosition).
// GPS is optional: the written location description is always required,
// because coordinates cannot tell which floor or room a barrier is in.
export default function LocationInput({ value, onChange, onBusyChange, disabled }) {
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  // The browser cannot cancel a position request, so on Cancel (or when the
  // component is removed) we simply ignore the answer when it arrives.
  const ignoreAnswer = useRef(false)

  useEffect(() => {
    return () => {
      ignoreAnswer.current = true
    }
  }, [])

  function setBusy(busy) {
    setLocating(busy)
    onBusyChange(busy)
  }

  function locate() {
    if (!window.isSecureContext || !navigator.geolocation) {
      setError('Location needs HTTPS (or localhost) and browser support. Enter the location description manually.')
      return
    }
    ignoreAnswer.current = false
    setError('')
    setBusy(true)
    // The first call shows the browser's location permission prompt.
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, LOCATION_OPTIONS)
  }

  function handleSuccess(position) {
    if (ignoreAnswer.current) return
    const { latitude, longitude, accuracy } = position.coords
    onChange({ latitude, longitude, accuracy, capturedAt: new Date(position.timestamp).toISOString() })
    setBusy(false)
  }

  function handleError(failure) {
    if (ignoreAnswer.current) return
    setError(ERROR_MESSAGES[failure.code] || 'Could not obtain location.')
    setBusy(false)
  }

  function cancel() {
    ignoreAnswer.current = true
    setBusy(false)
  }

  return (
    <div className="device-block">
      <h3>
        <LocateIcon /> Device location <span className="optional">optional</span>
      </h3>
      <p className="field-note">
        Stand near the barrier before capturing. Accuracy varies; coordinates cannot identify a floor or room.
      </p>
      <Coordinates value={value} />

      <div className="actions">
        <button type="button" className={value ? '' : 'primary'} disabled={disabled || locating} onClick={locate}>
          {locating ? 'Locating…' : value ? 'Refresh location' : 'Get my location'}
        </button>
        {locating && (
          <button type="button" onClick={cancel}>
            Cancel location
          </button>
        )}
        {value && (
          <button type="button" disabled={disabled || locating} onClick={() => onChange(null)}>
            Remove location
          </button>
        )}
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

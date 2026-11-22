import { useEffect, useRef, useState } from 'react'

export function Photo({ blob, alt }) {
  const image = useRef(null)
  useEffect(() => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    image.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [blob])
  return blob ? <img ref={image} className="record-photo" alt={alt} /> : null
}

function toPhoto(source, width, height) {
  const scale = Math.min(1, 1280 / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale)); canvas.height = Math.max(1, Math.round(height * scale))
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not capture this image.')), 'image/jpeg', 0.8))
}

export default function PhotoInput({ photo, onChange, onBusyChange, disabled }) {
  const [active, setActive] = useState(false)
  const [busy, setBusy] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const video = useRef(null)
  const stream = useRef(null)
  const requestId = useRef(0)
  useEffect(() => () => { requestId.current += 1; stream.current?.getTracks().forEach((track) => track.stop()) }, [])
  useEffect(() => {
    if (active && video.current) { video.current.srcObject = stream.current; video.current.play().catch(() => setError('Tap the video play control to start the preview.')) }
  }, [active])
  function stop() {
    requestId.current += 1
    stream.current?.getTracks().forEach((track) => track.stop())
    stream.current = null; setActive(false); setBusy(false); setReady(false); onBusyChange(false)
  }
  async function start() {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError('Camera needs HTTPS (or localhost) and a supported browser. You can still choose a photo.'); return
    }
    const request = ++requestId.current
    setBusy(true); onBusyChange(true); setError('')
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      if (request !== requestId.current) { media.getTracks().forEach((track) => track.stop()); return }
      stream.current = media; setActive(true); setBusy(false)
    } catch (failure) {
      if (request !== requestId.current) return
      setError(failure.name === 'NotAllowedError' ? 'Camera permission was denied. You can enable it in site settings or choose a photo.' : 'Camera unavailable or already in use. Close other camera apps or choose a photo.')
      setBusy(false); onBusyChange(false)
    }
  }
  async function capture() {
    if (!video.current?.videoWidth) { setError('Wait for the camera preview.'); return }
    const request = requestId.current
    setBusy(true)
    try {
      const blob = await toPhoto(video.current, video.current.videoWidth, video.current.videoHeight)
      if (request !== requestId.current) return
      onChange(blob); stop()
    } catch (failure) { if (request === requestId.current) { setError(failure.message); setBusy(false) } }
  }
  async function choose(event) {
    const file = event.target.files?.[0]; event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setError('Choose a JPG, PNG or WebP image smaller than 10 MB.'); return
    }
    const request = ++requestId.current
    setBusy(true); onBusyChange(true); setError('')
    const url = URL.createObjectURL(file)
    try {
      const img = new Image(); img.src = url; await img.decode()
      if (img.naturalWidth * img.naturalHeight > 50000000) throw new Error('This image is too large. Choose a smaller photo.')
      const blob = await toPhoto(img, img.naturalWidth, img.naturalHeight)
      if (request === requestId.current) onChange(blob)
    } catch { if (request === requestId.current) setError('Could not read this image. Try a smaller JPG or PNG.') }
    finally { URL.revokeObjectURL(url); if (request === requestId.current) { setBusy(false); onBusyChange(false) } }
  }
  return <div className="device-block">
    <h3>Photo <span className="optional">optional</span></h3>
    <p className="field-note">Photograph the barrier, avoiding faces and personal information. Photos stay on this device.</p>
    {active && <video ref={video} autoPlay muted playsInline controls onLoadedData={() => setReady(true)} aria-label="Camera preview" />}
    <div className="actions">
      {!active && !busy && <button type="button" disabled={disabled} onClick={start}>Open camera</button>}
      {active && <button type="button" disabled={!ready || busy} onClick={capture}>Take photo</button>}
      {(active || busy) && <button type="button" onClick={stop}>Cancel camera / photo</button>}
    </div>
    {!active && !busy && <><label htmlFor="photo-file">Or choose a photo</label><input id="photo-file" type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled} onChange={choose} /></>}
    {busy && <p role="status">Preparing photo… If a permission prompt stays open, answer it or cancel.</p>}
    {error && <p role="alert" className="error">{error}</p>}
    <Photo blob={photo} alt="Attached barrier" />
    {photo && <button type="button" disabled={disabled || active || busy} onClick={() => onChange(null)}>Remove photo</button>}
  </div>
}

import { useEffect, useRef, useState } from 'react'
import PhotoPreview from './PhotoPreview'
import { CameraIcon } from './Icons'

const MAX_EDGE = 1280 // longest side of a stored photo, in pixels
const JPEG_QUALITY = 0.8
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Draw an image (a video frame or a chosen file) onto a canvas, shrink it,
// and export it as a JPEG Blob. Smaller photos = less device storage used.
function toJpegBlob(source, width, height) {
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height)

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not capture this image.'))),
      'image/jpeg',
      JPEG_QUALITY,
    )
  })
}

function stopCamera(stream) {
  stream?.getTracks().forEach((track) => track.stop()) // turns the camera light off
}

// Device API 1: the camera (MediaDevices.getUserMedia), with a file-picker fallback.
export default function PhotoInput({ photo, onChange, onBusyChange, disabled }) {
  // mode: 'idle' -> 'requesting' (permission prompt) -> 'preview' (live video) -> back to 'idle'
  //       'processing' is used while a chosen file is being resized.
  const [mode, setMode] = useState('idle')
  const [error, setError] = useState('')
  const video = useRef(null)
  const stream = useRef(null)
  const cancelled = useRef(false) // true after Cancel, or after this component is removed

  function changeMode(nextMode) {
    setMode(nextMode)
    onBusyChange(nextMode !== 'idle') // tell the form to pause saving while the camera is in use
  }

  // Clean up when the component is removed: always release the camera.
  useEffect(() => {
    return () => {
      cancelled.current = true
      stopCamera(stream.current)
    }
  }, [])

  // When the preview is shown, connect the camera stream to the <video> element.
  useEffect(() => {
    if (mode === 'preview' && video.current) {
      video.current.srcObject = stream.current
      video.current.play().catch(() => setError('Tap the video play control to start the preview.'))
    }
  }, [mode])

  async function openCamera() {
    // Camera access needs HTTPS (or localhost) and a supporting browser.
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError('Camera needs HTTPS (or localhost) and a supported browser. You can still choose a photo.')
      return
    }
    cancelled.current = false
    setError('')
    changeMode('requesting')

    try {
      // This line shows the browser's permission prompt the first time.
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } }, // prefer the back camera
        audio: false,
      })
      // The user may have pressed Cancel while the permission prompt was open.
      if (cancelled.current) {
        stopCamera(media)
        return
      }
      stream.current = media
      changeMode('preview')
    } catch (failure) {
      if (cancelled.current) return
      setError(
        failure.name === 'NotAllowedError'
          ? 'Camera permission was denied. You can enable it in site settings or choose a photo.'
          : 'Camera unavailable or already in use. Close other camera apps or choose a photo.',
      )
      changeMode('idle')
    }
  }

  function closeCamera() {
    cancelled.current = true
    stopCamera(stream.current)
    stream.current = null
    changeMode('idle')
  }

  async function takePhoto() {
    const frame = video.current
    if (!frame?.videoWidth) {
      setError('Wait for the camera preview.')
      return
    }
    try {
      const blob = await toJpegBlob(frame, frame.videoWidth, frame.videoHeight)
      if (cancelled.current) return
      onChange(blob) // give the photo to the form
      closeCamera()
    } catch (failure) {
      setError(failure.message)
    }
  }

  // Fallback: choose an existing photo instead of using the live camera.
  async function choosePhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = '' // allow choosing the same file again later
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE) {
      setError('Choose a JPG, PNG or WebP image smaller than 10 MB.')
      return
    }

    cancelled.current = false
    setError('')
    changeMode('processing')
    const fileUrl = URL.createObjectURL(file)
    try {
      const image = new Image()
      image.src = fileUrl
      await image.decode()
      if (image.naturalWidth * image.naturalHeight > 50_000_000) throw new Error('too large')
      const blob = await toJpegBlob(image, image.naturalWidth, image.naturalHeight)
      if (!cancelled.current) onChange(blob)
    } catch {
      if (!cancelled.current) setError('Could not read this image. Try a smaller JPG or PNG.')
    } finally {
      URL.revokeObjectURL(fileUrl)
      if (!cancelled.current) changeMode('idle')
    }
  }

  const idle = mode === 'idle'

  return (
    <div className="device-block">
      <h3>
        <CameraIcon /> Photo <span className="optional">optional</span>
      </h3>
      <p className="field-note">
        Photograph the barrier, avoiding faces and personal information. Photos stay on this device.
      </p>

      {mode === 'preview' && (
        // playsInline keeps the video inside the page on iPhone instead of going full screen.
        <video ref={video} autoPlay muted playsInline controls aria-label="Camera preview" />
      )}

      <div className="actions">
        {idle && (
          <button type="button" className="primary" disabled={disabled} onClick={openCamera}>
            Open camera
          </button>
        )}
        {mode === 'preview' && (
          <button type="button" className="primary" onClick={takePhoto}>
            Take photo
          </button>
        )}
        {!idle && (
          <button type="button" onClick={closeCamera}>
            Cancel camera / photo
          </button>
        )}
      </div>

      {idle && (
        <>
          <label htmlFor="photo-file">Or choose a photo</label>
          <input
            id="photo-file"
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            disabled={disabled}
            onChange={choosePhoto}
          />
        </>
      )}

      {(mode === 'requesting' || mode === 'processing') && (
        <p role="status">Preparing photo… If a permission prompt stays open, answer it or cancel.</p>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <PhotoPreview blob={photo} alt="Attached barrier" />
      {photo && (
        <button type="button" disabled={disabled || !idle} onClick={() => onChange(null)}>
          Remove photo
        </button>
      )}
    </div>
  )
}

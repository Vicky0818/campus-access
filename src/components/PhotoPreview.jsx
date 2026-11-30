import { useEffect, useRef } from 'react'

// Shows a photo Blob stored in IndexedDB.
// A Blob is raw image data; the <img> tag needs a URL, so we create a temporary "object URL".
export default function PhotoPreview({ blob, alt, className = 'record-photo' }) {
  const image = useRef(null)

  useEffect(() => {
    if (!blob) return
    const objectUrl = URL.createObjectURL(blob)
    image.current.src = objectUrl
    // Clean up: release the memory when the photo changes or disappears.
    return () => URL.revokeObjectURL(objectUrl)
  }, [blob])

  if (!blob) return null
  return <img ref={image} className={className} alt={alt} />
}

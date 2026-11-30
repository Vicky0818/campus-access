// Save a Blob (text report or photo) as a file on the device.
export function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  // Free the temporary URL a little later, after the download has started.
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

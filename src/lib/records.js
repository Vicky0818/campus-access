export const categories = ['Blocked route', 'Damaged surface', 'Other access barrier']
export const statuses = ['Still present', 'Cleared']
export const emptyForm = () => ({ title: '', location: '', category: categories[0], description: '', status: statuses[0], photo: null, coordinates: null })
export function cleanForm(form) {
  const result = { ...form, title: form.title.trim(), location: form.location.trim(), description: form.description.trim() }
  if (!result.title || !result.location || !result.description) throw new Error('Enter a title, location and description. Spaces alone are not valid.')
  if (result.title.length > 100 || result.location.length > 160 || result.description.length > 1000) throw new Error('One or more fields exceed the length limit.')
  if (!categories.includes(result.category) || !statuses.includes(result.status)) throw new Error('Select a valid category and status.')
  return result
}
export function filterRecords(records, search, status) {
  const query = search.trim().toLowerCase()
  return records.filter((record) => (status === 'All' || record.status === status) &&
    [record.title, record.location, record.description, record.category].some((value) => value.toLowerCase().includes(query)))
}
export function reportText(record) {
  const gps = record.coordinates
  return ['Campus Access — barrier report', '', `Title: ${record.title}`, `Location: ${record.location}`,
    `Category: ${record.category}`, `Observed status: ${record.status}`, `Description: ${record.description}`,
    `Recorded: ${record.createdAt}`, `Last updated: ${record.updatedAt}`,
    gps ? `Coordinates: ${gps.latitude}, ${gps.longitude} (accuracy ±${Math.round(gps.accuracy)} m; captured ${gps.capturedAt})` : 'Coordinates: not attached',
    `Photo: ${record.photo ? 'attached separately in the app; export photo separately if needed' : 'not attached'}`, '',
    'This is a user observation. It has not been submitted to or verified by campus staff.'].join('\n')
}
export function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url; link.download = filename; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

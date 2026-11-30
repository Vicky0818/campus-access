// Pure helper functions for barrier records.
// "Pure" means: no React, no database, no browser APIs. This keeps them easy to test
// (see tests/records.test.js).

export const CATEGORIES = ['Blocked route', 'Damaged surface', 'Other access barrier']
export const STATUSES = ['Still present', 'Cleared']
export const LIMITS = { title: 100, location: 160, description: 1000 }

// A special error type, so the app can tell "the user typed something invalid"
// apart from "the database failed".
export class ValidationError extends Error {}

// The values shown in an empty form.
export function emptyForm() {
  return {
    title: '',
    location: '',
    category: CATEGORIES[0],
    description: '',
    status: STATUSES[0],
    photo: null,
    coordinates: null,
  }
}

// Copy the editable fields of a saved record into the form (used by "Edit").
export function formFromRecord(record) {
  const { title, location, category, description, status, photo, coordinates } = record
  return { title, location, category, description, status, photo, coordinates }
}

// Check the form and return a cleaned copy. Throws ValidationError if something is wrong.
export function validateForm(form) {
  const cleaned = {
    ...form,
    title: form.title.trim(),
    location: form.location.trim(),
    description: form.description.trim(),
  }

  if (!cleaned.title || !cleaned.location || !cleaned.description) {
    throw new ValidationError('Enter a title, location and description. Spaces alone are not valid.')
  }
  if (
    cleaned.title.length > LIMITS.title ||
    cleaned.location.length > LIMITS.location ||
    cleaned.description.length > LIMITS.description
  ) {
    throw new ValidationError('One or more fields exceed the length limit.')
  }
  if (!CATEGORIES.includes(cleaned.category) || !STATUSES.includes(cleaned.status)) {
    throw new ValidationError('Select a valid category and status.')
  }
  return cleaned
}

// Turn a form into a complete record that can be stored.
// - New record (no previous): create a new unique id and a createdAt time.
// - Edited record: KEEP the same id and createdAt, only change updatedAt.
//   Keeping the id is what makes IndexedDB's put() replace the old record.
export function buildRecord(form, previous) {
  const cleaned = validateForm(form)
  const now = new Date().toISOString()

  return {
    ...cleaned,
    id: previous ? previous.id : crypto.randomUUID(),
    createdAt: previous ? previous.createdAt : now,
    updatedAt: now,
  }
}

export function sortNewestFirst(records) {
  return [...records].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// Search (title, location, description, category) AND status filter.
// filter() returns a new array; the original records are not changed.
export function filterRecords(records, search, status) {
  const query = search.trim().toLowerCase()

  return records.filter((record) => {
    const statusMatches = status === 'All' || record.status === status
    const searchable = [record.title, record.location, record.description, record.category]
    const textMatches = searchable.some((value) => value.toLowerCase().includes(query))
    return statusMatches && textMatches
  })
}

// Plain-text report used by "Export report".
export function reportText(record) {
  const gps = record.coordinates
  const coordinatesLine = gps
    ? `Coordinates: ${gps.latitude}, ${gps.longitude} (accuracy ±${Math.round(gps.accuracy)} m; captured ${gps.capturedAt})`
    : 'Coordinates: not attached'
  const photoLine = record.photo
    ? 'Photo: attached separately in the app; export photo separately if needed'
    : 'Photo: not attached'

  return [
    'Campus Access — barrier report',
    '',
    `Title: ${record.title}`,
    `Location: ${record.location}`,
    `Category: ${record.category}`,
    `Observed status: ${record.status}`,
    `Description: ${record.description}`,
    `Recorded: ${record.createdAt}`,
    `Last updated: ${record.updatedAt}`,
    coordinatesLine,
    photoLine,
    '',
    'This is a user observation. It has not been submitted to or verified by campus staff.',
  ].join('\n')
}

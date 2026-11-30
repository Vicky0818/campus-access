import test from 'node:test'
import assert from 'node:assert/strict'
import {
  emptyForm,
  validateForm,
  buildRecord,
  formFromRecord,
  sortNewestFirst,
  filterRecords,
  reportText,
  ValidationError,
} from '../src/lib/records.js'

const sample = {
  ...emptyForm(),
  title: 'Ramp blocked',
  location: 'Library',
  description: 'Bicycles at the entrance',
  id: 'example',
  createdAt: '2026-11-22T00:00:00Z',
  updatedAt: '2026-11-22T00:00:00Z',
}

test('required fields reject whitespace and preserve the original input', () => {
  const input = { ...sample, title: '   ' }
  assert.throws(() => validateForm(input), ValidationError)
  assert.equal(input.title, '   ')
})

test('validation trims text but retains a photo and coordinates', () => {
  const photo = new Blob(['sample'], { type: 'image/jpeg' })
  const gps = { latitude: 55, longitude: -4, accuracy: 12 }
  const result = validateForm({ ...sample, title: ' Ramp blocked ', photo, coordinates: gps })
  assert.equal(result.title, 'Ramp blocked')
  assert.equal(result.photo, photo)
  assert.equal(result.coordinates, gps)
})

test('unexpected status and overlong titles are rejected', () => {
  assert.throws(() => validateForm({ ...sample, status: 'Officially repaired' }), /valid/)
  assert.throws(() => validateForm({ ...sample, title: 'x'.repeat(101) }), /length/)
})

test('a new record gets a new id; an edited record keeps its id and createdAt', () => {
  const created = buildRecord(emptyFormWith({ title: 'New' }))
  assert.ok(created.id)
  assert.equal(created.createdAt, created.updatedAt)

  const edited = buildRecord({ ...formFromRecord(sample), status: 'Cleared' }, sample)
  assert.equal(edited.id, sample.id)
  assert.equal(edited.createdAt, sample.createdAt)
  assert.notEqual(edited.updatedAt, sample.updatedAt)
  assert.equal(edited.status, 'Cleared')
})

test('records are sorted newest first without changing the original array', () => {
  const older = { ...sample, id: 'older', createdAt: '2026-11-01T00:00:00Z' }
  const original = [older, sample]
  assert.deepEqual(
    sortNewestFirst(original).map((r) => r.id),
    ['example', 'older'],
  )
  assert.equal(original[0].id, 'older')
})

test('search and status filters compose without changing the source records', () => {
  const records = [sample, { ...sample, id: 'second', status: 'Cleared' }]
  assert.equal(filterRecords(records, ' LIBRARY ', 'Cleared')[0].id, 'second')
  assert.equal(filterRecords(records, 'unknown', 'All').length, 0)
  assert.equal(records.length, 2)
})

test('export distinguishes absent GPS from recorded GPS and never claims submission', () => {
  assert.match(reportText(sample), /Coordinates: not attached/)
  const text = reportText({
    ...sample,
    coordinates: { latitude: 55.8, longitude: -4.4, accuracy: 11.7, capturedAt: '2026-11-22T00:00:00Z' },
  })
  assert.match(text, /55.8, -4.4/)
  assert.match(text, /±12 m/)
  assert.match(text, /has not been submitted/)
})

function emptyFormWith(fields) {
  return { ...emptyForm(), location: 'Library', description: 'Test', ...fields }
}

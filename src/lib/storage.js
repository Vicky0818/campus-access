// All IndexedDB code lives in this file. The rest of the app only calls
// loadRecords(), saveRecord() and deleteRecord(), and never touches the database directly.
//
// Why IndexedDB instead of localStorage?
// - It can store real objects, including photo Blobs (localStorage only stores strings).
// - It is asynchronous, so saving a photo does not freeze the screen.
// - It is persistent: data survives closing and reopening the app, and works offline.

const DB_NAME = 'campus-access'
const DB_VERSION = 1
const STORE = 'barriers' // like a "table"; every record is identified by its id

// Open (or create) the database.
// onupgradeneeded only runs the first time, or when DB_VERSION is increased.
function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('This browser does not support local storage.'))
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Close other Campus Access tabs, then retry.'))
  })
}

// Run one database operation inside a transaction.
// Important: we resolve when the TRANSACTION COMPLETES (the data is really written),
// not when the request succeeds. So the app only shows "saved" after a real commit.
async function runTransaction(mode, operation) {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode)
    const request = operation(transaction.objectStore(STORE))

    transaction.oncomplete = () => {
      db.close()
      resolve(request.result)
    }
    // If any request fails, the whole transaction is aborted and nothing is saved.
    transaction.onabort = () => {
      db.close()
      reject(transaction.error || new Error('Storage transaction failed.'))
    }
  })
}

// READ: get every saved record.
export function loadRecords() {
  return runTransaction('readonly', (store) => store.getAll())
}

// CREATE and UPDATE: put() inserts a new id, or replaces the record that has the same id.
export function saveRecord(record) {
  return runTransaction('readwrite', (store) => store.put(record))
}

// DELETE: remove the record with this id.
export function deleteRecord(id) {
  return runTransaction('readwrite', (store) => store.delete(id))
}

// Turn a storage error into a message the user can act on.
export function storageError(error) {
  if (error?.name === 'QuotaExceededError') {
    return 'Device storage is full. Export important records, then remove unneeded records or photos.'
  }
  return `Could not access local records. Your unsaved input is still here. ${error?.message || 'Please retry.'}`
}

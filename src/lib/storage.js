const DATABASE = 'campus-access'
const STORE = 'barriers'

// Each operation owns its connection and resolves only after the transaction commits.
function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error('This browser does not support local storage.'))
    const request = indexedDB.open(DATABASE, 1)
    let blocked = false
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' })
    request.onsuccess = () => {
      if (blocked) { request.result.close(); return }
      request.result.onversionchange = () => request.result.close()
      resolve(request.result)
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () => { blocked = true; reject(new Error('Close other Campus Access tabs, then retry.')) }
  })
}

async function transaction(mode, operation) {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    let tx
    try {
      tx = database.transaction(STORE, mode)
      const request = operation(tx.objectStore(STORE))
      tx.oncomplete = () => { database.close(); resolve(request.result) }
      tx.onabort = () => { database.close(); reject(tx.error || request.error || new Error('Storage transaction failed.')) }
      tx.onerror = () => { /* onabort reports failed transactions. */ }
    } catch (error) { database.close(); reject(error) }
  })
}

export const loadRecords = () => transaction('readonly', (store) => store.getAll())
export const saveRecord = (record) => transaction('readwrite', (store) => store.put(record))
export const deleteRecord = (id) => transaction('readwrite', (store) => store.delete(id))
export function storageError(error) {
  return error?.name === 'QuotaExceededError'
    ? 'Device storage is full. Export important records, then remove unneeded records or photos.'
    : `Could not access local records. Your unsaved input is still here. ${error?.message || 'Please retry.'}`
}

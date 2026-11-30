import { useEffect, useState } from 'react'
import { loadRecords, saveRecord, deleteRecord, storageError } from '../lib/storage'
import { buildRecord, sortNewestFirst } from '../lib/records'

// Custom hook: keeps the list of records in React state AND in IndexedDB.
//
// Two copies of the data:
// - IndexedDB = the permanent copy on the device (survives closing the app).
// - React state = the copy currently shown on screen.
// Rule: write to IndexedDB first, then update React state.
export function useRecords() {
  const [records, setRecords] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState('')

  // READ: load the saved records once, when the app starts.
  useEffect(() => {
    let ignore = false // becomes true if the component is removed before loading finishes

    loadRecords()
      .then((saved) => {
        if (ignore) return
        setRecords(sortNewestFirst(saved))
        setLoaded(true)
      })
      .catch((failure) => {
        if (!ignore) setLoadError(storageError(failure))
      })

    return () => {
      ignore = true
    }
  }, [])

  // CREATE (editingId is null) or UPDATE (editingId is the record being edited).
  async function saveBarrier(form, editingId) {
    const previous = records.find((record) => record.id === editingId)
    const record = buildRecord(form, previous) // validates; may throw ValidationError

    await saveRecord(record) // wait until IndexedDB has really committed the data

    if (previous) {
      // UPDATE: map() replaces only the record with the same id -> the total count does not change.
      setRecords((current) => current.map((item) => (item.id === record.id ? record : item)))
    } else {
      // CREATE: add the new record at the top of the list.
      setRecords((current) => [record, ...current])
    }
    return { record, isUpdate: Boolean(previous) }
  }

  // DELETE: remove from IndexedDB first, then filter() it out of the screen list.
  async function removeBarrier(id) {
    await deleteRecord(id)
    setRecords((current) => current.filter((item) => item.id !== id))
  }

  return { records, loaded, loadError, saveBarrier, removeBarrier }
}

import { useState } from 'react'
import AppStatus from './components/AppStatus'
import RecordForm from './components/RecordForm'
import RecordList from './components/RecordList'
import RecordDetails from './components/RecordDetails'
import { useRecords } from './hooks/useRecords'
import { storageError } from './lib/storage'
import { downloadFile } from './lib/download'
import { emptyForm, formFromRecord, filterRecords, reportText, ValidationError } from './lib/records'
import './App.css'

// App is the "coordinator": it owns the shared state and passes data and
// functions down to the components as props.
export default function App() {
  // Saved records + CRUD functions (IndexedDB is handled inside the hook).
  const { records, loaded, loadError, saveBarrier, removeBarrier } = useRecords()

  // Form state is "lifted up" to App, because both the form and the list's
  // Edit button need to change it.
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null) // null = creating a new record
  const [formKey, setFormKey] = useState(0) // changing this resets the form's camera/GPS parts

  const [selectedId, setSelectedId] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [working, setWorking] = useState(false) // true while saving or deleting
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [listError, setListError] = useState('')

  // Derived values: calculated from state on every render, not stored separately.
  const visibleRecords = filterRecords(records, search, statusFilter)
  const selectedRecord = records.find((record) => record.id === selectedId)

  function updateField(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }))
    setFormError('')
  }

  function resetForm() {
    setForm(emptyForm())
    setEditingId(null)
    setFormError('')
    setFormKey((key) => key + 1)
  }

  // CREATE or UPDATE
  async function handleSave() {
    setWorking(true)
    setFormError('')
    try {
      const { record, isUpdate } = await saveBarrier(form, editingId)
      // Show the saved record: select it and clear search/filter so it is visible.
      setSelectedId(record.id)
      setSearch('')
      setStatusFilter('All')
      setMessage(isUpdate ? 'Changes saved on this device.' : 'Record saved on this device.')
      resetForm()
    } catch (failure) {
      // Invalid input -> show the validation message. Anything else is a storage problem.
      // Either way the user's typed input stays in the form.
      setFormError(failure instanceof ValidationError ? failure.message : storageError(failure))
    } finally {
      setWorking(false)
    }
  }

  function handleCancel() {
    setMessage(editingId ? 'Editing cancelled. Original record unchanged.' : 'Form cleared.')
    resetForm()
  }

  function handleEdit(record) {
    setForm(formFromRecord(record))
    setEditingId(record.id)
    setSelectedId(record.id)
    setFormError('')
    setFormKey((key) => key + 1)
    setMessage('Editing record. Save your changes or cancel.')
  }

  // DELETE
  async function handleDelete(record) {
    setWorking(true)
    setListError('')
    try {
      await removeBarrier(record.id)
      if (selectedId === record.id) setSelectedId(null)
      if (editingId === record.id) resetForm()
      setMessage('Record removed from this device.')
    } catch (failure) {
      setListError(storageError(failure))
    } finally {
      setWorking(false)
    }
  }

  function exportReport(record) {
    const file = new Blob([reportText(record)], { type: 'text/plain;charset=utf-8' })
    downloadFile(file, `campus-report-${record.id}.txt`)
    setMessage('Report exported. It has not been submitted to campus staff. Export the photo separately if required.')
  }

  function exportPhoto(record) {
    downloadFile(record.photo, `campus-photo-${record.id}.jpg`)
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <img className="brand-logo" src="/campus.svg" width="58" height="58" alt="" />
        <div>
          <p className="eyebrow">A clearer route across campus</p>
          <h1>Campus Access</h1>
        </div>
      </header>
      <p className="intro">Record access barriers, attach evidence and keep track of what has changed.</p>

      <AppStatus />
      <aside className="session-note">
        Saved on this device · Nothing is automatically sent to campus staff. Export a report when you choose to share
        it.
      </aside>

      <p className="feedback" role="status">
        {message || (!loaded && !loadError ? 'Loading saved records…' : '')}
      </p>
      {loadError && (
        <div className="error-box" role="alert">
          <p>{loadError}</p>
          <button onClick={() => window.location.reload()}>Retry loading</button>
        </div>
      )}
      {listError && (
        <p role="alert" className="error">
          {listError}
        </p>
      )}

      <div className="workspace">
        <RecordForm
          key={formKey}
          form={form}
          editing={editingId !== null}
          disabled={!loaded}
          saving={working}
          error={formError}
          onChange={updateField}
          onSubmit={handleSave}
          onCancel={handleCancel}
        />

        <section className="panel" aria-labelledby="records-heading">
          <RecordList
            totalCount={records.length}
            records={visibleRecords}
            loaded={loaded}
            search={search}
            statusFilter={statusFilter}
            selectedId={selectedId}
            working={working}
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            onSelect={setSelectedId}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
          <div id="record-details">
            {selectedRecord && (
              <RecordDetails record={selectedRecord} onExportReport={exportReport} onExportPhoto={exportPhoto} />
            )}
          </div>
        </section>
      </div>

      <footer>Campus Access · Student prototype · For emergencies, use your campus emergency procedure.</footer>
    </main>
  )
}

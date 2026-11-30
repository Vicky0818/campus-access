import { useState } from 'react'
import AppStatus from './components/AppStatus'
import RecordForm from './components/RecordForm'
import RecordList from './components/RecordList'
import BottomNav from './components/BottomNav'
import { useRecords } from './hooks/useRecords'
import { useMediaQuery } from './hooks/useMediaQuery'
import { storageError } from './lib/storage'
import { downloadFile } from './lib/download'
import { emptyForm, formFromRecord, filterRecords, reportText, ValidationError } from './lib/records'
import './App.css'

// App is the "coordinator": it owns the shared state and passes data and
// functions down to the components as props.
export default function App() {
  // Saved records + CRUD functions (IndexedDB is handled inside the hook).
  const { records, loaded, loadError, saveBarrier, removeBarrier } = useRecords()

  // Phones show one screen at a time ('records' or 'form'); wide screens show both side by side.
  const isWide = useMediaQuery('(min-width: 900px)')
  const [view, setView] = useState('records')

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

  // Derived value: calculated from state on every render, not stored separately.
  const visibleRecords = filterRecords(records, search, statusFilter)

  function showView(nextView) {
    setView(nextView)
    window.scrollTo({ top: 0 })
  }

  // Bottom navigation: switching screens also clears the last status message.
  function navigate(nextView) {
    setMessage('')
    showView(nextView)
  }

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
      // Show the saved record: open it and clear search/filter so it is visible.
      setSelectedId(record.id)
      setSearch('')
      setStatusFilter('All')
      setMessage(isUpdate ? 'Changes saved on this device.' : 'Record saved on this device.')
      resetForm()
      showView('records')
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
    if (editingId) showView('records')
    resetForm()
  }

  function handleEdit(record) {
    setForm(formFromRecord(record))
    setEditingId(record.id)
    setSelectedId(record.id)
    setFormError('')
    setFormKey((key) => key + 1)
    setMessage('Editing record. Save your changes or cancel.')
    showView('form')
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

  function toggleDetails(id) {
    setSelectedId((current) => (current === id ? null : id))
  }

  function exportReport(record) {
    const file = new Blob([reportText(record)], { type: 'text/plain;charset=utf-8' })
    downloadFile(file, `campus-report-${record.id}.txt`)
    setMessage('Report exported. It has not been submitted to campus staff. Export the photo separately if required.')
  }

  function exportPhoto(record) {
    downloadFile(record.photo, `campus-photo-${record.id}.jpg`)
  }

  // Conditional rendering: on a phone only the active screen is rendered.
  const showForm = isWide || view === 'form'
  const showList = isWide || view === 'records'

  return (
    <div className="app">
      <header className="sign-header">
        <div className="sign-inner">
          <img className="brand-logo" src="/campus.svg" width="52" height="52" alt="" />
          <div>
            <h1>Campus Access</h1>
            <p className="tagline">Record access barriers around campus</p>
          </div>
        </div>
      </header>

      <main className="app-shell">
        <AppStatus />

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
          {showForm && (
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
          )}

          {showList && (
            <RecordList
              allRecords={records}
              records={visibleRecords}
              loaded={loaded}
              search={search}
              statusFilter={statusFilter}
              selectedId={selectedId}
              working={working}
              onSearchChange={setSearch}
              onStatusFilterChange={setStatusFilter}
              onToggleDetails={toggleDetails}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onExportReport={exportReport}
              onExportPhoto={exportPhoto}
              onCreate={() => navigate('form')}
            />
          )}
        </div>

        <footer>
          Saved only on this device. Nothing is sent to campus staff automatically. For emergencies, follow your campus
          emergency procedure.
        </footer>
      </main>

      {!isWide && (
        <BottomNav view={view} recordCount={records.length} editing={editingId !== null} onChange={navigate} />
      )}
    </div>
  )
}

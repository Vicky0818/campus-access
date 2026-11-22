import { useEffect, useRef, useState } from 'react'
import PhotoInput, { Photo } from './components/Photo'
import LocationInput, { Coordinates } from './components/LocationInput'
import AppStatus from './components/AppStatus'
import { loadRecords, saveRecord, deleteRecord, storageError } from './lib/storage'
import { emptyForm, cleanForm, filterRecords, categories, statuses, reportText, downloadFile } from './lib/records'
import './App.css'

export default function App() {
  const [records, setRecords] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [locationBusy, setLocationBusy] = useState(false)
  const [formVersion, setFormVersion] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const titleInput = useRef(null)
  const selectedRecord = records.find((record) => record.id === selectedId)
  const visibleRecords = filterRecords(records, search, statusFilter)
  const locked = !loaded || busy || photoBusy || locationBusy

  // READ on startup. StrictMode may re-run this effect; the disposed flag prevents stale updates.
  useEffect(() => {
    let disposed = false
    loadRecords().then((saved) => { if (!disposed) { setRecords(saved.sort((a, b) => b.createdAt.localeCompare(a.createdAt))); setLoaded(true) } })
      .catch((failure) => { if (!disposed) setLoadError(storageError(failure)) })
    return () => { disposed = true }
  }, [])

  function handleFieldChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value })); setError('')
  }
  function resetForm() {
    setForm(emptyForm()); setEditingId(null); setError('')
    setFormVersion((version) => version + 1); setPhotoBusy(false); setLocationBusy(false)
  }
  async function handleSave(event) {
    event.preventDefault()
    if (locked) return
    setError(''); setBusy(true)
    try {
      const cleaned = cleanForm(form)
      const previous = records.find((record) => record.id === editingId)
      const now = new Date().toISOString()
      const record = { ...cleaned, id: previous?.id || crypto.randomUUID(), createdAt: previous?.createdAt || now, updatedAt: now }
      // Commit to disk first: do not display a success message for a failed write.
      await saveRecord(record)
      setRecords((current) => previous ? current.map((item) => item.id === record.id ? record : item) : [record, ...current])
      setSelectedId(record.id); setSearch(''); setStatusFilter('All')
      setMessage(previous ? 'Changes saved on this device.' : 'Record saved on this device.'); resetForm()
    } catch (failure) { setError(failure.message?.startsWith('Enter ') || failure.message?.startsWith('Select ') || failure.message?.includes('length limit') ? failure.message : storageError(failure)) }
    finally { setBusy(false) }
  }
  function handleEdit(record) {
    setForm({ title: record.title, location: record.location, category: record.category, description: record.description, status: record.status, photo: record.photo, coordinates: record.coordinates })
    setEditingId(record.id); setSelectedId(record.id); setError(''); setPendingDeleteId(null)
    setFormVersion((version) => version + 1)
    setMessage('Editing record. Save your changes or cancel.'); titleInput.current?.focus()
  }
  async function handleDelete(record) {
    if (locked) return
    setBusy(true); setError('')
    try {
      await deleteRecord(record.id)
      setRecords((current) => current.filter((item) => item.id !== record.id))
      if (selectedId === record.id) setSelectedId(null)
      if (editingId === record.id) resetForm()
      setPendingDeleteId(null); setMessage('Record removed from this device.')
    } catch (failure) { setError(storageError(failure)) }
    finally { setBusy(false) }
  }
  function exportReport(record) {
    downloadFile(new Blob([reportText(record)], { type: 'text/plain;charset=utf-8' }), `campus-report-${record.id}.txt`)
    setMessage('Report exported. It has not been submitted to campus staff. Export the photo separately if required.')
  }

  return <main className="app-shell">
    <header className="app-header"><img className="brand-logo" src="/campus.svg" width="58" height="58" alt="" /><div><p className="eyebrow">A clearer route across campus</p><h1>Campus Access</h1></div></header>
    <p className="intro">Record access barriers, attach evidence and keep track of what has changed.</p>
    <AppStatus />
    <aside className="session-note">Saved on this device · Nothing is automatically sent to campus staff. Export a report when you choose to share it.</aside>
    <p className="feedback" role="status">{message || (!loaded && !loadError ? 'Loading saved records…' : '')}</p>
    {loadError && <div className="error-box" role="alert"><p>{loadError}</p><button onClick={() => window.location.reload()}>Retry loading</button></div>}
    {error && <p role="alert" className="error">{error}</p>}
    <div className="workspace">
      <section className="panel form-panel" aria-labelledby="form-heading">
        <h2 id="form-heading">{editingId ? 'Edit barrier' : 'Record a barrier'}</h2>
        <p className="section-note">Describe the barrier first. Add a photo and device location when available.</p>
        <form onSubmit={handleSave}>
          <fieldset disabled={!loaded || busy}>
            <label htmlFor="title">Title *</label><input ref={titleInput} id="title" name="title" value={form.title} onChange={handleFieldChange} maxLength={100} required placeholder="e.g. Library ramp blocked" />
            <label htmlFor="location">Location description *</label><input id="location" name="location" value={form.location} onChange={handleFieldChange} maxLength={160} required placeholder="e.g. Library east entrance" />
            <label htmlFor="category">Category</label><select id="category" name="category" value={form.category} onChange={handleFieldChange}>{categories.map((category) => <option key={category}>{category}</option>)}</select>
            <label htmlFor="description">Description *</label><textarea id="description" name="description" value={form.description} onChange={handleFieldChange} maxLength={1000} rows={4} required placeholder="How does this barrier affect access?" />
            <label htmlFor="status">Observed status</label><select id="status" name="status" value={form.status} onChange={handleFieldChange}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
            <p className="field-note">Your observation, not an official maintenance update.</p>
            <PhotoInput key={`photo-${formVersion}`} photo={form.photo} onChange={(photo) => setForm((previous) => ({ ...previous, photo }))} onBusyChange={setPhotoBusy} disabled={busy || locationBusy} />
            <LocationInput key={`location-${formVersion}`} value={form.coordinates} onChange={(coordinates) => setForm((previous) => ({ ...previous, coordinates }))} onBusyChange={setLocationBusy} disabled={busy || photoBusy} />
            <div className="actions"><button className="primary" type="submit" disabled={locked}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Save record'}</button>
              <button type="button" disabled={busy} onClick={() => { resetForm(); setMessage(editingId ? 'Editing cancelled. Original record unchanged.' : 'Form cleared.') }}>{editingId ? 'Cancel editing' : 'Clear form'}</button></div>
          </fieldset>
        </form>
      </section>
      <section className="panel" aria-labelledby="records-heading">
        <div className="section-header"><h2 id="records-heading">My records</h2><span className="count" aria-label={`${records.length} total records`}>{records.length}</span></div>
        <label htmlFor="search">Search records</label><input id="search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title, place or description" />
        <label htmlFor="filter">Filter by status</label><select id="filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
        {loaded && visibleRecords.length === 0 && <div className="empty-state"><h3>{records.length ? 'No matching records' : 'No barriers recorded yet'}</h3><p>{records.length ? 'Try a different search or status filter.' : 'Start with the form to save your first observation.'}</p></div>}
        <ul className="record-list">{visibleRecords.map((record) => <li key={record.id} className={selectedId === record.id ? 'record-card selected' : 'record-card'}>
          <span className={record.status === 'Cleared' ? 'badge cleared' : 'badge'}>{record.status}</span><h3>{record.title}</h3><p>{record.location}</p>
          <p className="field-note">{record.category} · {record.photo ? 'Photo attached' : 'No photo'} · {record.coordinates ? 'Location attached' : 'No coordinates'}</p>
          <div className="actions"><button type="button" aria-expanded={selectedId === record.id} aria-controls="record-details" onClick={() => setSelectedId(record.id)}>View details</button><button type="button" disabled={locked} onClick={() => handleEdit(record)}>Edit</button><button type="button" disabled={locked} className="danger" onClick={() => setPendingDeleteId(record.id)}>Delete</button></div>
          {pendingDeleteId === record.id && <div className="delete-confirm"><p role="alert">Delete this record and its photo from this device? This cannot be undone.</p><div className="actions"><button type="button" disabled={locked} className="danger" onClick={() => handleDelete(record)}>Confirm deletion</button><button type="button" onClick={() => setPendingDeleteId(null)}>Keep record</button></div></div>}
        </li>)}</ul>
        <div id="record-details">{selectedRecord && <section className="details" aria-labelledby="detail-heading"><h2 id="detail-heading">Record details</h2><Photo blob={selectedRecord.photo} alt={`Barrier: ${selectedRecord.title}`} />
          <dl><dt>Title</dt><dd>{selectedRecord.title}</dd><dt>Location</dt><dd>{selectedRecord.location}</dd><dt>Category</dt><dd>{selectedRecord.category}</dd><dt>Description</dt><dd className="description">{selectedRecord.description}</dd><dt>Observed status</dt><dd>{selectedRecord.status}</dd><dt>Recorded</dt><dd>{new Date(selectedRecord.createdAt).toLocaleString()}</dd><dt>Last updated</dt><dd>{new Date(selectedRecord.updatedAt).toLocaleString()}</dd></dl>
          <Coordinates value={selectedRecord.coordinates} /><div className="actions"><button type="button" onClick={() => exportReport(selectedRecord)}>Export report</button>{selectedRecord.photo && <button type="button" onClick={() => downloadFile(selectedRecord.photo, `campus-photo-${selectedRecord.id}.jpg`)}>Export photo</button>}</div><p className="field-note">The report includes any attached coordinates. Review it before sharing. Photos are exported separately.</p>
        </section>}</div>
      </section>
    </div>
    <footer>Campus Access · Student prototype · For emergencies, use your campus emergency procedure.</footer>
  </main>
}

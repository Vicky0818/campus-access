import { useState } from 'react'
import './App.css'

// A new object is created each time a blank form is needed.
function createEmptyForm() {
  return { title: '', location: '', category: 'Blocked route', description: '', status: 'Still present' }
}

export default function App() {
  // records: the list; form: current inputs; IDs: which record we are viewing/editing.
  const [records, setRecords] = useState([])
  const [form, setForm] = useState(createEmptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const selectedRecord = records.find((record) => record.id === selectedId)

  // Copy the form, then change only the field whose name matches the input.
  function handleFieldChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
    setError('')
  }

  function resetForm() {
    setForm(createEmptyForm())
    setEditingId(null)
    setError('')
  }

  // CREATE and UPDATE share one form. An editingId means we are updating.
  function handleSave(event) {
    event.preventDefault()
    const cleaned = {
      ...form,
      title: form.title.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
    }
    if (!cleaned.title || !cleaned.location || !cleaned.description) {
      setError('Please enter a title, location and description. Spaces alone are not valid.')
      return
    }
    if (editingId !== null) {
      setRecords((previous) => previous.map((record) =>
        record.id === editingId ? { ...record, ...cleaned } : record,
      ))
      setSelectedId(editingId)
      setMessage('Record updated for this session.')
    } else {
      const newRecord = { ...cleaned, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
      setRecords((previous) => [newRecord, ...previous])
      setSelectedId(newRecord.id)
      setMessage('Record added for this session.')
    }
    resetForm()
  }

  function handleEdit(record) {
    setForm({ title: record.title, location: record.location, category: record.category, description: record.description, status: record.status })
    setEditingId(record.id)
    setSelectedId(record.id)
    setError('')
    setMessage('Editing record. Save your changes or cancel.')
    document.getElementById('title').focus()
  }

  // DELETE: keep every record except the one whose ID matches.
  function handleDelete(record) {
    setRecords((previous) => previous.filter((item) => item.id !== record.id))
    if (selectedId === record.id) setSelectedId(null)
    if (editingId === record.id) resetForm()
    setPendingDeleteId(null)
    setMessage('Record deleted.')
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-icon" aria-hidden="true">CA</div>
        <div><p className="eyebrow">A clearer route across campus</p><h1>Campus Access</h1></div>
      </header>
      <p className="intro">Keep track of blocked routes, damaged paths and other campus access barriers.</p>
      <aside className="session-note">Practice version: records last for this session only. Refreshing clears them. Records are not sent to campus staff.</aside>
      <p className="feedback" role="status">{message}</p>
      <div className="workspace">
        <section className="panel form-panel" aria-labelledby="form-heading">
          <h2 id="form-heading">{editingId !== null ? 'Edit barrier' : 'Record a barrier'}</h2>
          <p className="section-note">All fields are required. Use a clear location that someone else can find.</p>
          <form onSubmit={handleSave}>
            <label htmlFor="title">Title</label>
            <input id="title" name="title" value={form.title} onChange={handleFieldChange} maxLength={100} required placeholder="e.g. Library ramp blocked" />
            <label htmlFor="location">Location</label>
            <input id="location" name="location" value={form.location} onChange={handleFieldChange} maxLength={160} required placeholder="e.g. Library east entrance" />
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={form.category} onChange={handleFieldChange}>
              <option>Blocked route</option><option>Damaged surface</option><option>Other access barrier</option>
            </select>
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" value={form.description} onChange={handleFieldChange} maxLength={1000} rows={4} required placeholder="Describe the barrier and how it affects access." />
            <label htmlFor="status">Observed status</label>
            <select id="status" name="status" value={form.status} onChange={handleFieldChange}>
              <option>Still present</option><option>Cleared</option>
            </select>
            <p className="field-note">Your observation, not an official maintenance update.</p>
            {error && <p role="alert" className="error">{error}</p>}
            <div className="actions">
              <button className="primary" type="submit">{editingId !== null ? 'Save changes' : 'Save record'}</button>
              {editingId !== null && <button type="button" onClick={() => { resetForm(); setMessage('Editing cancelled. Original record unchanged.') }}>Cancel editing</button>}
            </div>
          </form>
        </section>
        <section className="panel" aria-labelledby="records-heading">
          <div className="section-header"><h2 id="records-heading">My records</h2><span className="count">{records.length}</span></div>
          {records.length === 0 ? <div className="empty-state"><h3>No barriers recorded yet</h3><p>Start with a title, location and description using the form.</p></div> : (
            <ul className="record-list">
              {records.map((record) => (
                <li key={record.id} className={selectedId === record.id ? 'record-card selected' : 'record-card'}>
                  <span className={record.status === 'Cleared' ? 'badge cleared' : 'badge'}>{record.status}</span>
                  <h3>{record.title}</h3><p>{record.location}</p>
                  <div className="actions">
                    <button type="button" aria-expanded={selectedId === record.id} aria-controls="record-details" onClick={() => setSelectedId(record.id)}>View details</button>
                    <button type="button" onClick={() => handleEdit(record)}>Edit</button>
                    <button type="button" className="danger" onClick={() => setPendingDeleteId(record.id)}>Delete</button>
                  </div>
                  {pendingDeleteId === record.id && <div className="delete-confirm">
                    <p role="alert">Delete this record? This cannot be undone.</p>
                    <div className="actions">
                      <button type="button" className="danger" onClick={() => handleDelete(record)}>Confirm deletion</button>
                      <button type="button" onClick={() => setPendingDeleteId(null)}>Keep record</button>
                    </div>
                  </div>}
                </li>
              ))}
            </ul>
          )}
          <div id="record-details">
            {selectedRecord && <section className="details" aria-labelledby="detail-heading">
              <h2 id="detail-heading">Record details</h2>
              <dl>
                <dt>Title</dt><dd>{selectedRecord.title}</dd>
                <dt>Location</dt><dd>{selectedRecord.location}</dd>
                <dt>Category</dt><dd>{selectedRecord.category}</dd>
                <dt>Description</dt><dd className="description">{selectedRecord.description}</dd>
                <dt>Observed status</dt><dd>{selectedRecord.status}</dd>
                <dt>Recorded</dt><dd>{new Date(selectedRecord.createdAt).toLocaleString()}</dd>
              </dl>
            </section>}
          </div>
        </section>
      </div>
    </main>
  )
}

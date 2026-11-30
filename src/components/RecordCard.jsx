import { useState } from 'react'

// One record in the list, with View / Edit / Delete.
// Delete asks for confirmation first; that "confirming" state only matters to this card,
// so it is kept here as local state instead of in App.
export default function RecordCard({ record, selected, working, onSelect, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const cleared = record.status === 'Cleared'

  return (
    <li className={selected ? 'record-card selected' : 'record-card'}>
      <span className={cleared ? 'badge cleared' : 'badge'}>{record.status}</span>
      <h3>{record.title}</h3>
      <p>{record.location}</p>
      <p className="field-note">
        {record.category} · {record.photo ? 'Photo attached' : 'No photo'} ·{' '}
        {record.coordinates ? 'Location attached' : 'No coordinates'}
      </p>

      <div className="actions">
        <button
          type="button"
          aria-expanded={selected}
          aria-controls="record-details"
          onClick={() => onSelect(record.id)}
        >
          View details
        </button>
        <button type="button" disabled={working} onClick={() => onEdit(record)}>
          Edit
        </button>
        <button type="button" disabled={working} className="danger" onClick={() => setConfirming(true)}>
          Delete
        </button>
      </div>

      {confirming && (
        <div className="delete-confirm">
          <p role="alert">Delete this record and its photo from this device? This cannot be undone.</p>
          <div className="actions">
            <button type="button" disabled={working} className="danger" onClick={() => onDelete(record)}>
              Confirm deletion
            </button>
            <button type="button" onClick={() => setConfirming(false)}>
              Keep record
            </button>
          </div>
        </div>
      )}
    </li>
  )
}

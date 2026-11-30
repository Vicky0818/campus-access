import { useState } from 'react'
import { CategoryIcon, PinIcon, CameraIcon, LocateIcon } from './Icons'
import StatusPlate from './StatusPlate'
import PhotoPreview from './PhotoPreview'
import RecordDetails from './RecordDetails'

// One record in the list, designed like a campus sign: a green category plate with a pictogram,
// the status plate, title and place. "View details" opens the full record inside the card.
// Delete asks for confirmation first; that "confirming" state only matters to this card,
// so it is kept here as local state instead of in App.
export default function RecordCard({
  record,
  selected,
  working,
  onToggleDetails,
  onEdit,
  onDelete,
  onExportReport,
  onExportPhoto,
}) {
  const [confirming, setConfirming] = useState(false)

  return (
    <li className={selected ? 'record-card selected' : 'record-card'}>
      <div className="card-main">
        <div className="category-plate" title={record.category}>
          <CategoryIcon category={record.category} size={30} />
        </div>

        <div className="card-text">
          <StatusPlate status={record.status} />
          <h3>{record.title}</h3>
          <p className="card-place">
            <PinIcon size={16} />
            {record.location}
          </p>
          <p className="card-meta">
            <span>{record.category}</span>
            {record.photo && (
              <span className="meta-chip">
                <CameraIcon size={14} /> Photo
              </span>
            )}
            {record.coordinates && (
              <span className="meta-chip">
                <LocateIcon size={14} /> GPS
              </span>
            )}
          </p>
        </div>

        {record.photo && !selected && <PhotoPreview blob={record.photo} alt="" className="card-thumb" />}
      </div>

      <div className="actions">
        <button type="button" aria-expanded={selected} onClick={() => onToggleDetails(record.id)}>
          {selected ? 'Hide details' : 'View details'}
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
            <button type="button" disabled={working} className="danger solid" onClick={() => onDelete(record)}>
              Confirm deletion
            </button>
            <button type="button" onClick={() => setConfirming(false)}>
              Keep record
            </button>
          </div>
        </div>
      )}

      {selected && <RecordDetails record={record} onExportReport={onExportReport} onExportPhoto={onExportPhoto} />}
    </li>
  )
}

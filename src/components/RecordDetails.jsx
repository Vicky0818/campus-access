import PhotoPreview from './PhotoPreview'
import Coordinates from './Coordinates'

// Full details of one record, plus the export buttons. Shown inside the open card.
export default function RecordDetails({ record, onExportReport, onExportPhoto }) {
  return (
    <section className="details" aria-label={`Details: ${record.title}`}>
      <PhotoPreview blob={record.photo} alt={`Barrier: ${record.title}`} />

      <dl>
        <dt>Description</dt>
        <dd className="description">{record.description}</dd>
        <dt>Category</dt>
        <dd>{record.category}</dd>
        <dt>Recorded</dt>
        <dd>{new Date(record.createdAt).toLocaleString()}</dd>
        <dt>Last updated</dt>
        <dd>{new Date(record.updatedAt).toLocaleString()}</dd>
        <dt>Device location</dt>
        <dd>
          <Coordinates value={record.coordinates} />
        </dd>
      </dl>

      <div className="actions">
        <button type="button" onClick={() => onExportReport(record)}>
          Export report
        </button>
        {record.photo && (
          <button type="button" onClick={() => onExportPhoto(record)}>
            Export photo
          </button>
        )}
      </div>
      <p className="field-note">The report includes any attached coordinates. Review it before sharing.</p>
    </section>
  )
}

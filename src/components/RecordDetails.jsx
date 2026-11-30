import PhotoPreview from './PhotoPreview'
import Coordinates from './Coordinates'

// Full details of the selected record, plus the export buttons.
export default function RecordDetails({ record, onExportReport, onExportPhoto }) {
  return (
    <section className="details" aria-labelledby="detail-heading">
      <h2 id="detail-heading">Record details</h2>
      <PhotoPreview blob={record.photo} alt={`Barrier: ${record.title}`} />

      <dl>
        <dt>Title</dt>
        <dd>{record.title}</dd>
        <dt>Location</dt>
        <dd>{record.location}</dd>
        <dt>Category</dt>
        <dd>{record.category}</dd>
        <dt>Description</dt>
        <dd className="description">{record.description}</dd>
        <dt>Observed status</dt>
        <dd>{record.status}</dd>
        <dt>Recorded</dt>
        <dd>{new Date(record.createdAt).toLocaleString()}</dd>
        <dt>Last updated</dt>
        <dd>{new Date(record.updatedAt).toLocaleString()}</dd>
      </dl>
      <Coordinates value={record.coordinates} />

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
      <p className="field-note">
        The report includes any attached coordinates. Review it before sharing. Photos are exported separately.
      </p>
    </section>
  )
}

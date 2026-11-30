import { TextField, SelectField } from './FormFields'
import RecordCard from './RecordCard'
import { AlertIcon, CheckIcon, PlusIcon } from './Icons'
import { STATUSES } from '../lib/records'

// Summary, search box, status filter and the list of record cards.
export default function RecordList({
  allRecords,
  records,
  loaded,
  search,
  statusFilter,
  selectedId,
  working,
  onSearchChange,
  onStatusFilterChange,
  onToggleDetails,
  onEdit,
  onDelete,
  onExportReport,
  onExportPhoto,
  onCreate,
}) {
  const nothingSaved = allRecords.length === 0
  // Derived values: counted from the records every render, never stored separately.
  const presentCount = allRecords.filter((record) => record.status === 'Still present').length
  const clearedCount = allRecords.length - presentCount

  return (
    <section className="panel records-panel" aria-labelledby="records-heading">
      <h2 id="records-heading">My records</h2>

      <div className="summary" aria-label="Summary">
        <p className="summary-plate present">
          <AlertIcon size={20} />
          <strong>{presentCount}</strong>
          <span>still present</span>
        </p>
        <p className="summary-plate cleared">
          <CheckIcon size={20} />
          <strong>{clearedCount}</strong>
          <span>cleared</span>
        </p>
      </div>

      <div className="list-tools">
        <TextField
          id="search"
          type="search"
          label="Search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Title, place or description"
        />
        <SelectField
          id="filter"
          label="Status"
          options={['All', ...STATUSES]}
          value={statusFilter}
          onChange={(event) => onStatusFilterChange(event.target.value)}
        />
      </div>

      {loaded && records.length === 0 && (
        <div className="empty-state">
          <h3>{nothingSaved ? 'No barriers recorded yet' : 'No matching records'}</h3>
          <p>
            {nothingSaved
              ? 'Spotted a blocked ramp or a broken path? Record it here.'
              : 'Try a different search or status.'}
          </p>
          {nothingSaved && (
            <button type="button" className="primary" onClick={onCreate}>
              <PlusIcon size={20} /> Record a barrier
            </button>
          )}
        </div>
      )}

      <ul className="record-list">
        {records.map((record) => (
          // key: React uses the unique id to track each item when the list changes.
          <RecordCard
            key={record.id}
            record={record}
            selected={record.id === selectedId}
            working={working}
            onToggleDetails={onToggleDetails}
            onEdit={onEdit}
            onDelete={onDelete}
            onExportReport={onExportReport}
            onExportPhoto={onExportPhoto}
          />
        ))}
      </ul>
    </section>
  )
}

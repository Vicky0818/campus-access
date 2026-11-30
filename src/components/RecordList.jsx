import { TextField, SelectField } from './FormFields'
import RecordCard from './RecordCard'
import { STATUSES } from '../lib/records'

// Search box, status filter and the list of record cards.
export default function RecordList({
  totalCount,
  records,
  loaded,
  search,
  statusFilter,
  selectedId,
  working,
  onSearchChange,
  onStatusFilterChange,
  onSelect,
  onEdit,
  onDelete,
}) {
  const nothingSaved = totalCount === 0

  return (
    <>
      <div className="section-header">
        <h2 id="records-heading">My records</h2>
        <span className="count" aria-label={`${totalCount} total records`}>
          {totalCount}
        </span>
      </div>

      <TextField
        id="search"
        type="search"
        label="Search records"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Title, place or description"
      />
      <SelectField
        id="filter"
        label="Filter by status"
        options={['All', ...STATUSES]}
        value={statusFilter}
        onChange={(event) => onStatusFilterChange(event.target.value)}
      />

      {loaded && records.length === 0 && (
        <div className="empty-state">
          <h3>{nothingSaved ? 'No barriers recorded yet' : 'No matching records'}</h3>
          <p>
            {nothingSaved
              ? 'Start with the form to save your first observation.'
              : 'Try a different search or status filter.'}
          </p>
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
            onSelect={onSelect}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </>
  )
}

import { ListIcon, PlusIcon, PencilIcon } from './Icons'

// Phone-only navigation between the two screens. App decides which one is shown.
export default function BottomNav({ view, recordCount, editing, onChange }) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      <button
        type="button"
        className={view === 'records' ? 'nav-item active' : 'nav-item'}
        aria-current={view === 'records' ? 'page' : undefined}
        onClick={() => onChange('records')}
      >
        <ListIcon />
        <span>Records</span>
        <span className="nav-count">{recordCount}</span>
      </button>
      <button
        type="button"
        className={view === 'form' ? 'nav-item active' : 'nav-item'}
        aria-current={view === 'form' ? 'page' : undefined}
        onClick={() => onChange('form')}
      >
        {editing ? <PencilIcon /> : <PlusIcon />}
        <span>{editing ? 'Editing' : 'New record'}</span>
      </button>
    </nav>
  )
}

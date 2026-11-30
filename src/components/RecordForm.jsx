import { useEffect, useRef, useState } from 'react'
import { TextField, SelectField } from './FormFields'
import PhotoInput from './PhotoInput'
import LocationInput from './LocationInput'
import { CATEGORIES, STATUSES, LIMITS } from '../lib/records'

// The create / edit form. It does not save anything itself:
// the form values live in App (lifted state) and onSubmit asks App to save.
export default function RecordForm({ form, editing, disabled, saving, error, onChange, onSubmit, onCancel }) {
  // While the camera or GPS is working, saving is paused.
  const [photoBusy, setPhotoBusy] = useState(false)
  const [locationBusy, setLocationBusy] = useState(false)
  const titleInput = useRef(null)
  const locked = disabled || saving || photoBusy || locationBusy

  // When editing starts, move the keyboard focus to the first field.
  useEffect(() => {
    if (editing) titleInput.current?.focus()
  }, [editing])

  // One handler for every text field and select: the input's "name" says which field changed.
  function handleInput(event) {
    onChange(event.target.name, event.target.value)
  }

  function handleSubmit(event) {
    event.preventDefault() // stop the browser from reloading the page
    if (!locked) onSubmit()
  }

  return (
    <section className="panel form-panel" aria-labelledby="form-heading">
      <h2 id="form-heading">{editing ? 'Edit barrier' : 'Record a barrier'}</h2>
      <p className="section-note">
        Describe the barrier in words first. A photo and your location are optional extras.
      </p>

      <form onSubmit={handleSubmit}>
        <fieldset disabled={disabled || saving}>
          <TextField
            id="title"
            name="title"
            label="Title *"
            ref={titleInput}
            value={form.title}
            onChange={handleInput}
            maxLength={LIMITS.title}
            required
            placeholder="e.g. Library ramp blocked"
          />
          <TextField
            id="location"
            name="location"
            label="Location description *"
            value={form.location}
            onChange={handleInput}
            maxLength={LIMITS.location}
            required
            placeholder="e.g. Library east entrance"
          />
          <SelectField
            id="category"
            name="category"
            label="Category"
            options={CATEGORIES}
            value={form.category}
            onChange={handleInput}
          />
          <TextField
            id="description"
            name="description"
            label="Description *"
            multiline
            value={form.description}
            onChange={handleInput}
            maxLength={LIMITS.description}
            required
            placeholder="How does this barrier affect access?"
          />
          <SelectField
            id="status"
            name="status"
            label="Observed status"
            options={STATUSES}
            value={form.status}
            onChange={handleInput}
          />
          <p className="field-note">Your observation, not an official maintenance update.</p>

          {/* Device API 1: camera */}
          <PhotoInput
            photo={form.photo}
            onChange={(photo) => onChange('photo', photo)}
            onBusyChange={setPhotoBusy}
            disabled={saving || locationBusy}
          />

          {/* Device API 2: geolocation */}
          <LocationInput
            value={form.coordinates}
            onChange={(coordinates) => onChange('coordinates', coordinates)}
            onBusyChange={setLocationBusy}
            disabled={saving || photoBusy}
          />

          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}

          <div className="actions">
            <button className="primary" type="submit" disabled={locked}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Save record'}
            </button>
            <button type="button" disabled={saving} onClick={onCancel}>
              {editing ? 'Cancel editing' : 'Clear form'}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  )
}

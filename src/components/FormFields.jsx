// Small reusable form components. Every field gets a visible <label> linked to its input
// (htmlFor + id), which helps screen readers and makes the label tappable on a phone.

export function TextField({ id, label, multiline = false, ref, ...inputProps }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea id={id} ref={ref} rows={4} {...inputProps} />
      ) : (
        <input id={id} ref={ref} {...inputProps} />
      )}
    </div>
  )
}

export function SelectField({ id, label, options, ...selectProps }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} {...selectProps}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  )
}

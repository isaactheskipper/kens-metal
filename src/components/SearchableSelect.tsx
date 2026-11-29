type Props = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: string[]
  placeholder?: string
  optional?: boolean
  error?: string
  hint?: string
}

/** Native, accessible searchable selection with no external dependency or API. */
export function SearchableSelect({ id, label, value, onChange, options, placeholder, optional, error, hint }: Props) {
  const listId = `${id}-options`
  return (
    <div className="field qb-field">
      <label className="field-label" htmlFor={id}>
        {label} {optional && <span className="optional">(optional)</span>}
      </label>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        list={listId}
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      <datalist id={listId}>
        {options.map((option) => <option key={option} value={option} />)}
      </datalist>
      {hint && !error && <span className="qb-hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="qb-error" id={`${id}-error`}>{error}</span>}
    </div>
  )
}

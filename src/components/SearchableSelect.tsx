import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Search } from 'lucide-react'
import { filterOptions } from '../utils/dropdown.ts'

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
  disabled?: boolean
  /** Installation location allows any customer-supplied description. */
  allowCustom?: boolean
}

type Position = { top: number; left: number; width: number; maxHeight: number }

/**
 * Custom searchable picker. iOS Safari renders <input list> as a plain text field,
 * so a native portal-based listbox is used for consistent behaviour on all platforms.
 */
export function SearchableSelect({
  id, label, value, onChange, options, placeholder, optional, error, hint, disabled, allowCustom,
}: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [custom, setCustom] = useState('')
  const [highlight, setHighlight] = useState(0)
  const [position, setPosition] = useState<Position>({ top: 0, left: 0, width: 0, maxHeight: 300 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listId = `${id}-options`
  const filtered = useMemo(() => filterOptions(options, query), [options, query])

  const close = () => setOpen(false)

  const measure = () => {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return
    const below = window.innerHeight - rect.bottom - 12
    const above = rect.top - 12
    const openBelow = below >= 180 || below >= above
    const maxHeight = Math.max(160, Math.min(340, openBelow ? below : above))
    const desiredTop = openBelow ? rect.bottom + 6 : rect.top - maxHeight - 6
    setPosition({
      top: Math.max(8, Math.min(desiredTop, Math.max(8, window.innerHeight - maxHeight - 8))),
      left: rect.left,
      width: rect.width,
      maxHeight,
    })
  }

  const toggle = () => {
    if (open) { close(); return }
    setQuery('')
    setCustom('')
    setHighlight(0)
    buttonRef.current?.scrollIntoView({ block: 'center' })
    requestAnimationFrame(() => {
      measure()
      setOpen(true)
    })
  }

  const select = (next: string) => {
    onChange(next)
    close()
  }

  useEffect(() => {
    if (!open) return
    searchRef.current?.focus()
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (!buttonRef.current?.contains(target) && !panelRef.current?.contains(target)) close()
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', measure)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', measure)
    }
  }, [open])

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlight((current) => Math.min(current + 1, Math.max(0, filtered.length - 1)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlight((current) => Math.max(0, current - 1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (filtered[highlight]) select(filtered[highlight])
      else if (allowCustom && custom.trim()) select(custom.trim())
    }
  }

  return (
    <div className="field qb-field qb-combobox">
      <label className="field-label" id={`${id}-label`} htmlFor={id}>
        {label} {optional && <span className="optional">(optional)</span>}
      </label>
      <button
        id={id}
        ref={buttonRef}
        type="button"
        className={`qb-combobox-button${open ? ' is-open' : ''}${value ? '' : ' is-placeholder'}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${id}-label`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        disabled={disabled}
        onClick={toggle}
      >
        <span>{value || placeholder || 'Select an option'}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {hint && !error && <span className="qb-hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="qb-error" id={`${id}-error`}>{error}</span>}
      {open && createPortal(
        <div
          ref={panelRef}
          className="qb-combobox-panel"
          role="dialog"
          aria-label={label}
          style={{ top: position.top, left: position.left, width: position.width, maxHeight: position.maxHeight }}
        >
          <div className="qb-combobox-search">
            <Search size={16} aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              placeholder="Search options"
              aria-label={`Search ${label}`}
              autoComplete="off"
              onChange={(event) => { setQuery(event.target.value); setHighlight(0) }}
              onKeyDown={onSearchKeyDown}
            />
          </div>
          <div className="qb-combobox-options" id={listId} role="listbox" aria-label={label}>
            {filtered.length === 0 && (
              <p className="qb-combobox-empty">No matching options</p>
            )}
            {filtered.map((option, index) => (
              <button
                type="button"
                role="option"
                aria-selected={option === value}
                key={option}
                className={`qb-combobox-option${index === highlight ? ' is-highlighted' : ''}${option === value ? ' is-selected' : ''}`}
                onMouseEnter={() => setHighlight(index)}
                onClick={() => select(option)}
              >
                <span>{option}</span>
                {option === value && <Check size={16} aria-hidden="true" />}
              </button>
            ))}
          </div>
          {allowCustom && (
            <div className="qb-combobox-custom">
              <input
                type="text"
                value={custom}
                placeholder="Or type your own description"
                aria-label={`Custom ${label}`}
                autoComplete="off"
                onChange={(event) => setCustom(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && custom.trim()) {
                    event.preventDefault()
                    select(custom.trim())
                  }
                }}
              />
              <button type="button" disabled={!custom.trim()} onClick={() => select(custom.trim())}>Use this</button>
            </div>
          )}
        </div>,
        document.body,
      )}
    </div>
  )
}

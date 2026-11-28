import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { allGrades, gradeId } from '../data/products'

const SUGGESTIONS = ['304', '316', 'EN24', 'H13', '6063', 'PA6', 'LG2', 'ST52']

export function GradeFinder() {
  const [query, setQuery] = useState('')
  const trimmed = query.trim().toLowerCase()

  const results = useMemo(() => {
    if (!trimmed) return []
    return allGrades
      .filter(
        (entry) =>
          entry.grade.toLowerCase().includes(trimmed) ||
          (entry.standard ?? '').toLowerCase().includes(trimmed) ||
          entry.category.toLowerCase().includes(trimmed),
      )
      .slice(0, 7)
  }, [trimmed])

  return (
    <div className="finder">
      <div className="finder-copy">
        <span className="mono-label">Grade index / quick search</span>
        <h2 style={{ marginTop: 14 }}>Know the grade? Look it up.</h2>
        <p>
          Search the stocked index by grade, equivalent standard or material family — from
          AISI 304 and EN24 to H13, 6063 and LG2.
        </p>
        <Link to="/products" className="link-arrow">
          Open the full material index <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="finder-panel">
        <div className="search-field">
          <Search size={18} aria-hidden="true" />
          <label className="sr-only" htmlFor="grade-search">
            Search grades, standards or material families
          </label>
          <input
            id="grade-search"
            type="search"
            placeholder="e.g. 316, EN19, H13, 6063…"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={17} aria-hidden="true" />
            </button>
          )}
        </div>

        {!trimmed && (
          <div className="chip-row" role="group" aria-label="Suggested grades">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="chip"
                onClick={() => setQuery(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {trimmed && (
          <div className="finder-results" aria-live="polite">
            {results.length > 0 ? (
              results.map((entry) => (
                <Link
                  key={`${entry.slug}-${entry.grade}`}
                  className="finder-result"
                  to={`/products/${entry.slug}#grade-${gradeId(entry.grade)}`}
                >
                  <strong>{entry.grade}</strong>
                  <em>{entry.standard ?? entry.category}</em>
                  <span className="finder-cat">{entry.category}</span>
                </Link>
              ))
            ) : (
              <p className="finder-empty">
                No match for “{query.trim()}” in the index. <Link to="/quote">Send the
                specification</Link> instead and contact the sales desk to confirm availability.
              </p>
            )}
          </div>
        )}

        <p className="finder-meta">
          <span>{allGrades.length} grades indexed</span>
          <span>Availability confirmed by the sales desk</span>
        </p>
      </div>
    </div>
  )
}

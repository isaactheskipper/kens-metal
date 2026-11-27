import { ArrowRight, Search, X } from 'lucide-react'

type CatalogToolbarProps = {
  query: string
  onQueryChange: (value: string) => void
  resultCount: number
  onSearch: () => void
}

const SUGGESTIONS = ['Stainless', 'EN24', 'Grade 316', 'Wear plate', 'H13', '6063']

export function CatalogToolbar({
  query,
  onQueryChange,
  resultCount,
  onSearch,
}: CatalogToolbarProps) {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch()
  }

  return (
    <section className="catalog-search-section" aria-labelledby="catalog-search-title">
      <div className="container">
        <div className="catalog-search-head">
          <div>
            <span className="mono-label">Catalogue search</span>
            <h2 id="catalog-search-title">Find a material or grade</h2>
          </div>
          <p>Search by family, grade name, standard or typical application.</p>
        </div>

        <form className="catalog-search" onSubmit={handleSubmit} role="search">
          <div className="catalog-search-field">
            <Search size={20} aria-hidden="true" />
            <label className="sr-only" htmlFor="catalog-search-input">
              Search material families, grades, standards or applications
            </label>
            <input
              id="catalog-search-input"
              type="search"
              placeholder="Try “316”, “EN24”, “wear plate” or “aluminium”"
              autoComplete="off"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className="catalog-search-clear"
                onClick={() => onQueryChange('')}
                aria-label="Clear search"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
          <button type="submit" className="btn btn-signal catalog-search-submit">
            Search materials
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        <div className="catalog-search-foot">
          <p className="catalog-count" aria-live="polite">
            {resultCount} {resultCount === 1 ? 'family' : 'families'} found
          </p>
          <div className="chip-row" role="group" aria-label="Suggested searches">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className={`chip${query.toLowerCase() === suggestion.toLowerCase() ? ' is-active' : ''}`}
                onClick={() => onQueryChange(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

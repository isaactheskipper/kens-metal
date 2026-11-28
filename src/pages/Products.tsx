import { useMemo, useRef, useState } from 'react'
import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { CatalogToolbar } from '../components/catalogToolbar'
import { filterProducts } from '../utils/catalog'
import { gradeIndex } from '../components/gradeIndex'
import { ProductGrid } from '../components/ProductCard'
import { Link } from 'react-router-dom'
import { products, allGrades } from '../data/products'

export default function ProductsPage() {
  const [query, setQuery] = useState('')
  const resultsRef = useRef<HTMLDivElement>(null)
  const filtered = useMemo(() => filterProducts(products, query), [query])

  const handleSearch = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    resultsRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <>
      <SEO
        title='Materials index — Kens Metal Industries'
        description={`Nine stocked material families and ${allGrades.length} verified grades: stainless steel, engineering steels, wear plate, mild steel, cast iron, tool steel, aluminium, nylon and copper base alloys`}
        path='/products'
        image='/images/stainless-1200.webp'
      />

      <PageHero
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Materials' }]}
        label={`Catalogue / ${String(products.length).padStart(2, '0')} families`}
        title='Materials index'
        lead='Nine stock families, verified chemistry, mechanics and available forms for East African industry.'
        aside={[
          { label: 'Families', value: String(products.length).padStart(2, '0') },
          { label: 'Grades indexed', value: allGrades.length },
          { label: 'Tools', value: <Link to="/weight-calculator">Weight calculator</Link> },
          { label: 'Catalogues', value: <Link to="/catalogue">Open catalogues</Link> },
          { label: 'Enquiries', value: <Link to="/quote">Request a quote</Link> },
        ]}
      />

      <CatalogToolbar
        query={query}
        onQueryChange={setQuery}
        resultCount={filtered.length}
        onSearch={handleSearch}
      />

      <div ref={resultsRef} className="catalog-results">
        {filtered.length > 0 ? (
          <ProductGrid products={filtered} />
        ) : (
          <section className="section">
            <div className="container">
              <div className="empty-state">
                <h2>No material matches “{query.trim()}”</h2>
                <p>
                  Try a family name, a grade such as 316 or EN24, or send the specification to
                  the sales desk for confirmation.
                </p>
                <div className="empty-actions">
                  <button type="button" className="btn btn-outline" onClick={() => setQuery('')}>
                    Clear search
                  </button>
                  <Link to="/quote" className="btn btn-signal">
                    Ask the sales desk
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {filtered.length > 0 && (
        <section className="section section-rule">
          <div className="container">
            {gradeIndex({ products: filtered })}
          </div>
        </section>
      )}
    </>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { listEnquiries } from '../api.ts'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { EmptyState, ErrorState, LoadingState, NoResultsState } from '../components/States.tsx'
import { emptyFilters, ENQUIRY_STATUSES, PROJECT_CATEGORIES, type Enquiry, type EnquiryFilters } from '../types.ts'
import { filterEnquiries, formatDate, paginate, quantityFor } from '../utils.ts'

const PAGE_SIZE = 10

function filtersFromParams(params: URLSearchParams): EnquiryFilters {
  const sort = params.get('sort') === 'oldest' ? 'oldest' : 'newest'
  return {
    search: params.get('q') ?? '',
    status: params.get('status') ?? '',
    group: params.get('group') ?? '',
    projectType: params.get('projectType') ?? '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
    sort,
  }
}

function locationFor(item: Enquiry) {
  const parts = [item.county, item.town, item.site_location].map((value) => value?.trim()).filter(Boolean)
  return parts.join(', ') || item.location || '—'
}

export default function Enquiries() {
  const [searchParams, setSearchParams] = useSearchParams()
  const paramsKey = searchParams.toString()
  const [items, setItems] = useState<Enquiry[]>([])
  const [filters, setFilters] = useState<EnquiryFilters>(() => filtersFromParams(searchParams))
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await listEnquiries()
        if (active) setItems(data)
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : 'Could not load enquiries.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [reloadKey])

  useEffect(() => {
    void Promise.resolve().then(() => {
      setFilters(filtersFromParams(new URLSearchParams(paramsKey)))
      setPage(1)
    })
  }, [paramsKey])

  const filtered = useMemo(() => filterEnquiries(items, filters), [items, filters])
  const result = paginate(filtered, page, PAGE_SIZE)
  const update = (key: keyof EnquiryFilters, value: string) => {
    setFilters((previous) => ({ ...previous, [key]: value }))
    setPage(1)
  }
  const clear = () => {
    setFilters(emptyFilters)
    setSearchParams({})
    setPage(1)
  }

  return (
    <div className="db-content">
      <header className="db-page-head">
        <div>
          <span className="mono-label">Enquiry management</span>
          <h1>Enquiries</h1>
          <p>Search, filter and open requests for full project details.</p>
        </div>
        <button type="button" className="db-btn" onClick={() => setReloadKey((value) => value + 1)} disabled={loading}>Refresh</button>
      </header>

      <section className="db-card">
        <div className="db-toolbar">
          <label className="db-field">
            <span>Search</span>
            <input type="search" value={filters.search} placeholder="Reference, customer name or phone" onChange={(event) => update('search', event.target.value)} />
          </label>
          <label className="db-field">
            <span>Status</span>
            <select value={filters.status} onChange={(event) => update('status', event.target.value)}>
              <option value="">All statuses</option>
              {ENQUIRY_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
          <label className="db-field">
            <span>Project type</span>
            <select value={filters.projectType} onChange={(event) => update('projectType', event.target.value)}>
              <option value="">All categories</option>
              {PROJECT_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label className="db-field">
            <span>From date</span>
            <input type="date" value={filters.from} onChange={(event) => update('from', event.target.value)} />
          </label>
        </div>
        <div className="db-toolbar-actions">
          <label className="db-field" style={{ maxWidth: 220 }}>
            <span>To date</span>
            <input type="date" value={filters.to} onChange={(event) => update('to', event.target.value)} />
          </label>
          <label className="db-field" style={{ maxWidth: 220 }}>
            <span>Sort</span>
            <select value={filters.sort} onChange={(event) => update('sort', event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          <button type="button" className="db-btn" onClick={clear} style={{ alignSelf: 'end' }}>
            <RotateCcw size={15} aria-hidden="true" /> Clear filters
          </button>
          {(filters.status || filters.group || filters.projectType || filters.from || filters.to || filters.search) && (
            <span className="db-kpi-note" style={{ alignSelf: 'end' }}>Filters are active</span>
          )}
        </div>

        {error && <ErrorState message={error} onRetry={() => setReloadKey((value) => value + 1)} />}
        {loading && !items.length ? <LoadingState label="Loading enquiries…" /> : (
          <>
            {items.length === 0 ? (
              <EmptyState title="No enquiries yet" description="When a customer submits a quotation request it will appear here." />
            ) : filtered.length === 0 ? <NoResultsState /> : (
              <>
                <div className="db-table-wrap">
                  <table className="db-table">
                    <thead>
                      <tr>
                        <th scope="col">Reference</th>
                        <th scope="col">Customer</th>
                        <th scope="col">Project type</th>
                        <th scope="col">Location</th>
                        <th scope="col">Submitted</th>
                        <th scope="col">Quantity</th>
                        <th scope="col">Status</th>
                        <th scope="col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.items.map((item) => (
                        <tr key={item.reference}>
                          <td><Link to={`/dashboard/enquiries/${item.reference}`}>{item.reference}</Link></td>
                          <td>{item.customer_name}{item.company ? <small> · {item.company}</small> : null}</td>
                          <td>{item.project_label}</td>
                          <td>{locationFor(item)}</td>
                          <td>{formatDate(item.created_at)}</td>
                          <td>{quantityFor(item) || '—'}</td>
                          <td><StatusBadge status={item.status} /></td>
                          <td><Link className="db-table-action" to={`/dashboard/enquiries/${item.reference}`}>View</Link></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="db-cards">
                  {result.items.map((item) => (
                    <Link className="db-enquiry-card" key={item.reference} to={`/dashboard/enquiries/${item.reference}`}>
                      <span className="db-row-ref">{item.reference}</span>
                      <strong>{item.customer_name}</strong>
                      <span>{item.project_label}</span>
                      <span>{locationFor(item)}</span>
                      <span>Quantity: {quantityFor(item) || '—'}</span>
                      <StatusBadge status={item.status} />
                      <span>Submitted {formatDate(item.created_at)}</span>
                      <span className="db-table-action">View details →</span>
                    </Link>
                  ))}
                </div>
                <div className="db-pagination">
                  <span>Page {result.page} of {result.pages} · {filtered.length} enquiries</span>
                  <span>
                    <button type="button" className="db-btn" disabled={result.page <= 1} onClick={() => setPage(result.page - 1)}>Previous</button>
                    {' '}
                    <button type="button" className="db-btn" disabled={result.page >= result.pages} onClick={() => setPage(result.page + 1)}>Next</button>
                  </span>
                </div>
              </>
            )}
          </>
        )}
      </section>
    </div>
  )
}

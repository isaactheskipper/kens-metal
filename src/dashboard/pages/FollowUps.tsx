import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { completeFollowUp, listEnquiries, listFollowUps, saveFollowUp } from '../api.ts'
import { EmptyState, ErrorState, LoadingState } from '../components/States.tsx'
import type { Enquiry, FollowUp } from '../types.ts'
import { dueLabel, followUpState, formatDate, type FollowUpState } from '../utils.ts'

type Tab = 'action' | 'overdue' | 'upcoming' | 'completed'

export default function FollowUps() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [tab, setTab] = useState<Tab>('action')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [newDate, setNewDate] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [list, items] = await Promise.all([listEnquiries(), listFollowUps()])
        if (active) { setEnquiries(list); setFollowUps(items) }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : 'Could not load follow-ups.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [reloadKey])

  const reload = () => setReloadKey((value) => value + 1)
  const visible = useMemo(() => {
    const itemsFor = (state: FollowUpState) => followUps.filter((item) => followUpState(item) === state)
    if (tab === 'action') return [...itemsFor('overdue'), ...itemsFor('due')]
    if (tab === 'overdue') return itemsFor('overdue')
    if (tab === 'upcoming') return itemsFor('upcoming')
    return itemsFor('completed')
  }, [followUps, tab])

  const doAction = async (action: () => Promise<void>) => {
    setActionError(null)
    try { await action(); reload() }
    catch (caught) { setActionError(caught instanceof Error ? caught.message : 'The change could not be saved.') }
  }

  const referenceFor = (item: FollowUp) => enquiries.find((enquiry) => enquiry.id === item.enquiry_id)?.reference ?? ''
  const customerFor = (item: FollowUp) => enquiries.find((enquiry) => enquiry.id === item.enquiry_id)?.customer_name ?? 'Enquiry'

  return (
    <div className="db-content">
      <header className="db-page-head">
        <div>
          <span className="mono-label">Sales pipeline</span>
          <h1>Follow-ups</h1>
          <p>Due, overdue and planned follow-ups with direct access to each enquiry.</p>
        </div>
        <button type="button" className="db-btn" onClick={reload} disabled={loading}>Refresh</button>
      </header>

      <div className="db-tabs" role="tablist" aria-label="Follow-up categories">
        {([
          ['action', 'Needs action'], ['overdue', 'Overdue'], ['upcoming', 'Upcoming'], ['completed', 'Completed'],
        ] as Array<[Tab, string]>).map(([value, label]) => (
          <button type="button" role="tab" aria-selected={tab === value} className={`db-tab${tab === value ? ' is-active' : ''}`} key={value} onClick={() => setTab(value)}>{label}</button>
        ))}
      </div>

      {actionError && <div className="db-error" role="alert">{actionError}</div>}
      {error && <ErrorState message={error} onRetry={reload} />}
      {loading && !followUps.length ? <LoadingState label="Loading follow-ups…" /> : (
        <section className="db-card">
          {visible.length === 0 ? (
            <EmptyState title="Nothing here" description="Follow-ups in this category will appear here." />
          ) : (
            <div className="db-list">
              {visible.map((item) => {
                const reference = referenceFor(item)
                return (
                  <div className="db-row" key={item.id}>
                    <div className="db-row-main">
                      <Link className="db-row-title" to={`/dashboard/enquiries/${reference}`}>{item.note || 'Follow-up'}</Link>
                      <span className="db-row-meta">{customerFor(item)} · {reference} · {dueLabel(item)}</span>
                    </div>
                    <span className="db-row-ref">{formatDate(item.due_at)}</span>
                    <span>
                      {editing === item.id ? (
                        <>
                          <input type="date" className="db-field" style={{ display: 'inline-flex', width: 160, minHeight: 44 }} value={newDate} onChange={(event) => setNewDate(event.target.value)} aria-label="New follow-up date" />
                          {' '}
                          <button type="button" className="db-btn db-btn-primary" onClick={() => {
                            void doAction(async () => { await saveFollowUp(reference, newDate, item.note, item.id); setEditing(null) })
                          }}>Save</button>
                        </>
                      ) : (
                        <>
                          <button type="button" className="db-btn" onClick={() => { setEditing(item.id); setNewDate(item.due_at.slice(0, 10)) }}>Reschedule</button>
                          {' '}
                          <button type="button" className="db-btn db-btn-primary" onClick={() => void doAction(() => completeFollowUp(item.id))}>Complete</button>
                        </>
                      )}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

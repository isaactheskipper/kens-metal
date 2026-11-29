import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarClock } from 'lucide-react'
import { listActivity, listEnquiries, listFollowUps } from '../api.ts'
import { KpiCard } from '../components/KpiCard.tsx'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { EmptyState, LoadingState } from '../components/States.tsx'
import { calculateKpis, followUpState, formatDate, formatDateTime } from '../utils.ts'
import type { ActivityItem, Enquiry, FollowUp } from '../types.ts'

type Data = { enquiries: Enquiry[]; followUps: FollowUp[]; activity: ActivityItem[] }

export default function Overview() {
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [enquiries, followUps, activity] = await Promise.all([
          listEnquiries(), listFollowUps(), listActivity(),
        ])
        if (active) setData({ enquiries, followUps, activity })
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : 'Could not load the dashboard.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [reloadKey])

  const refresh = useCallback(() => setReloadKey((value) => value + 1), [])
  const enquiries = data?.enquiries ?? []
  const followUps = data?.followUps ?? []
  const activity = data?.activity ?? []
  const openFollowUps = followUps.filter((item) => followUpState(item) !== 'completed')
  const dueNow = openFollowUps.filter((item) => ['due', 'overdue'].includes(followUpState(item)))
  const overdue = openFollowUps.filter((item) => followUpState(item) === 'overdue')
  const kpis = calculateKpis(enquiries)

  return (
    <div className="db-content">
      <header className="db-page-head">
        <div>
          <span className="mono-label">Operations / overview</span>
          <h1>Good day, enquiry desk</h1>
          <p>Live view of quotation requests and the work that needs attention.</p>
        </div>
        <button type="button" className="db-btn" onClick={refresh} disabled={loading}>Refresh</button>
      </header>

      {error && <div className="db-error" role="alert">{error}</div>}
      {loading && !data ? <LoadingState label="Loading dashboard…" /> : data && (
        <>
          <section className="db-grid db-grid-kpi" aria-label="Enquiry metrics">
            <KpiCard label="Total enquiries" value={kpis.total} note="All stored requests" to="/dashboard/enquiries" />
            <KpiCard label="New enquiries" value={kpis.new} note="Awaiting first review" to="/dashboard/enquiries?status=Received" />
            <KpiCard label="In progress" value={kpis.inProgress} note="Review, quotation and production" to="/dashboard/enquiries?group=in-progress" />
            <KpiCard label="Quotations sent" value={kpis.sent} note="Awaiting customer response" to="/dashboard/enquiries?status=Quotation%20Sent" />
            <KpiCard label="Approved projects" value={kpis.approved} note="Approved, awaiting production" to="/dashboard/enquiries?status=Approved" />
            <KpiCard label="Completed projects" value={kpis.completed} note="Delivered and closed" to="/dashboard/enquiries?status=Completed" />
            <KpiCard label="Follow-ups due" value={dueNow.length} note={`${overdue.length} overdue`} to="/dashboard/follow-ups" />
          </section>

          <div className="db-grid db-grid-two" style={{ marginTop: 22 }}>
            <section className="db-card">
              <div className="db-card-head">
                <h2>Recent enquiries</h2>
                <Link className="db-card-link" to="/dashboard/enquiries">View all <ArrowRight size={14} aria-hidden="true" /></Link>
              </div>
              {enquiries.length === 0 ? (
                <EmptyState title="No enquiries yet" description="Submitted quotation requests will appear here." />
              ) : (
                <div className="db-list">
                  {enquiries.slice(0, 6).map((item) => (
                    <div className="db-row" key={item.reference}>
                      <div className="db-row-main">
                        <Link className="db-row-title" to={`/dashboard/enquiries/${item.reference}`}>{item.customer_name}</Link>
                        <span className="db-row-meta">{item.project_label} · {formatDate(item.created_at)}</span>
                      </div>
                      <span className="db-row-ref">{item.reference}</span>
                      <StatusBadge status={item.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="db-card">
              <div className="db-card-head">
                <h2>Follow-ups needing action</h2>
                <CalendarClock size={18} aria-hidden="true" />
              </div>
              {dueNow.length === 0 ? (
                <EmptyState title="Nothing due now" description="Due and overdue follow-ups will appear here." />
              ) : (
                <div className="db-list">
                  {dueNow.slice(0, 5).map((item) => (
                    <div className="db-row" key={item.id}>
                      <div className="db-row-main">
                        <Link className="db-row-title" to={`/dashboard/enquiries/${enquiries.find((e) => e.id === item.enquiry_id)?.reference ?? ''}`}>
                          {item.note || 'Follow-up'}
                        </Link>
                        <span className="db-row-meta">{formatDate(item.due_at)} · {followUpState(item)}</span>
                      </div>
                      <span className="db-row-ref">Follow-up</span>
                      <span className="db-row-ref">{followUpState(item)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="db-card" style={{ marginTop: 22 }}>
            <div className="db-card-head"><h2>Recent activity</h2></div>
            {activity.length === 0 ? (
              <EmptyState title="No activity yet" description="Status, note and follow-up changes will be recorded here." />
            ) : (
              <div className="db-activity">
                {activity.slice(0, 6).map((item) => (
                  <div className="db-activity-item" key={item.id}>
                    <span className="db-row-ref">{item.action}</span>
                    <div>
                      <strong>{item.action}{item.detail ? ` — ${item.detail}` : ''}</strong>
                      <small>{formatDateTime(item.created_at)}{item.actor_email ? ` · ${item.actor_email}` : ''}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

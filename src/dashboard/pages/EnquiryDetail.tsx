import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Download, ExternalLink } from 'lucide-react'
import {
  addNote, completeFollowUp, getEnquiry, getFileUrl, listActivity, listFiles, listFollowUps,
  listNotes, saveFollowUp, updateStatus,
} from '../api.ts'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { ErrorState, LoadingState } from '../components/States.tsx'
import { ENQUIRY_STATUSES, type ActivityItem, type Enquiry, type EnquiryFile, type EnquiryNote, type EnquiryStatus, type FollowUp } from '../types.ts'
import { dueLabel, followUpState, formatDateTime, formatFileSize, isValidStatus, safeFilename } from '../utils.ts'

type Data = {
  enquiry: Enquiry
  files: EnquiryFile[]
  notes: EnquiryNote[]
  followUps: FollowUp[]
  activity: ActivityItem[]
}

export default function EnquiryDetail() {
  const { reference = '' } = useParams()
  const [data, setData] = useState<Data | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('Received')
  const [note, setNote] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')
  const [followUpNote, setFollowUpNote] = useState('')
  const [editingFollowUp, setEditingFollowUp] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [enquiry, followUps, activity] = await Promise.all([
        getEnquiry(reference), listFollowUps(), listActivity(),
      ])
      if (!enquiry) throw new Error('Enquiry not found.')
      const [enquiryFiles, enquiryNotes] = await Promise.all([
        listFiles(enquiry.id), listNotes(enquiry.id),
      ])
      setData({
        enquiry, files: enquiryFiles, notes: enquiryNotes,
        followUps: followUps.filter((item) => item.enquiry_id === enquiry.id),
        activity: activity.filter((item) => item.enquiry_id === enquiry.id),
      })
      setStatus(enquiry.status)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load this enquiry.')
    } finally {
      setLoading(false)
    }
  }, [reference])

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => { if (active) void load() })
    return () => { active = false }
  }, [load])

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true)
    setActionError(null)
    setNotice(null)
    try {
      await action()
      setNotice(success)
      await load()
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'The change could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  const submitNote = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => { await addNote(reference, note); setNote('') }, 'Internal note saved.')
  }

  const submitFollowUp = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      await saveFollowUp(reference, followUpDate, followUpNote, editingFollowUp ?? undefined)
      setFollowUpDate(''); setFollowUpNote(''); setEditingFollowUp(null)
    }, 'Follow-up saved.')
  }

  const openFile = async (file: EnquiryFile, download: boolean) => {
    setActionError(null)
    try {
      const url = await getFileUrl(file)
      if (!url) throw new Error('This file is not available.')
      const link = document.createElement('a')
      link.href = url
      link.download = download ? safeFilename(file.file_name) : ''
      link.target = download ? '_self' : '_blank'
      link.rel = 'noopener noreferrer'
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not open this file.')
    }
  }

  if (loading && !data) return <div className="db-content"><LoadingState label="Loading enquiry…" /></div>
  if (error || !data) return <div className="db-content"><ErrorState message={error ?? 'Enquiry not found.'} onRetry={() => void load()} /></div>

  const { enquiry, files, notes, followUps, activity } = data
  const openFollowUps = followUps.filter((item) => !item.completed)

  return (
    <div className="db-content">
      <header className="db-page-head">
        <div>
          <span className="mono-label">Enquiry / {enquiry.reference}</span>
          <h1>{enquiry.customer_name}</h1>
          <p>{enquiry.project_label} · Submitted {formatDateTime(enquiry.created_at)}</p>
        </div>
        <Link className="db-btn" to="/dashboard/enquiries"><ArrowLeft size={15} aria-hidden="true" /> Back to enquiries</Link>
      </header>

      {actionError && <div className="db-error" role="alert">{actionError}</div>}
      {notice && <div className="db-notice" role="status">{notice}</div>}

      <div className="db-grid db-detail-grid">
        <section className="db-card">
          <div className="db-card-head"><h2>Project</h2><StatusBadge status={enquiry.status} /></div>
          <dl>
            <div className="db-def"><dt>Reference</dt><dd>{enquiry.reference}</dd></div>
            <div className="db-def"><dt>Category</dt><dd>{enquiry.project_label}</dd></div>
            {enquiry.title && <div className="db-def"><dt>Project title</dt><dd>{enquiry.title}</dd></div>}
            {enquiry.description && <div className="db-def"><dt>Description</dt><dd>{enquiry.description}</dd></div>}
            {enquiry.urgent && <div className="db-def"><dt>Priority</dt><dd>Urgent</dd></div>}
            <div className="db-def"><dt>Submitted</dt><dd>{formatDateTime(enquiry.created_at)}</dd></div>
          </dl>
        </section>

        <section className="db-card">
          <div className="db-card-head"><h2>Customer</h2></div>
          <dl>
            <div className="db-def"><dt>Name</dt><dd>{enquiry.customer_name}</dd></div>
            <div className="db-def"><dt>Phone</dt><dd>{enquiry.phone}</dd></div>
            {enquiry.email && <div className="db-def"><dt>Email</dt><dd>{enquiry.email}</dd></div>}
            {enquiry.company && <div className="db-def"><dt>Company</dt><dd>{enquiry.company}</dd></div>}
            {enquiry.location && <div className="db-def"><dt>Location</dt><dd>{enquiry.location}</dd></div>}
            {enquiry.county && <div className="db-def"><dt>County</dt><dd>{enquiry.county}</dd></div>}
            {enquiry.town && <div className="db-def"><dt>Town / city</dt><dd>{enquiry.town}</dd></div>}
            {enquiry.site_location && <div className="db-def"><dt>Installation location</dt><dd>{enquiry.site_location}</dd></div>}
          </dl>
        </section>

        <section className="db-card db-card-wide">
          <div className="db-card-head"><h2>Specifications</h2></div>
          {enquiry.specifications.length === 0 ? (
            <p className="db-note">No specifications were supplied with this enquiry.</p>
          ) : (
            <dl>
              {enquiry.specifications.map((row) => (
                <div className="db-def" key={`${row.label}-${row.value}`}>
                  <dt>{row.label}</dt><dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section className="db-card">
          <div className="db-card-head"><h2>Reference files</h2><span className="db-kpi-note">{files.length} file{files.length === 1 ? '' : 's'}</span></div>
          {files.length === 0 ? (
            <p className="db-note">No files were submitted with this enquiry.</p>
          ) : (
            <div>
              {files.map((file) => (
                <div className="db-file-row" key={file.id}>
                  <span>{safeFilename(file.file_name)}<small>{file.mime_type} · {formatFileSize(file.size_bytes)}</small></span>
                  <button type="button" className="db-btn" onClick={() => void openFile(file, true)}><Download size={14} aria-hidden="true" /> Download</button>
                  <button type="button" className="db-btn" onClick={() => void openFile(file, false)}><ExternalLink size={14} aria-hidden="true" /> Open</button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="db-card">
          <div className="db-card-head"><h2>Enquiry status</h2></div>
          <form onSubmit={(event) => {
            event.preventDefault()
            if (!isValidStatus(status)) { setActionError('Choose a valid status.'); return }
            void run(() => updateStatus(reference, status as EnquiryStatus), 'Status updated.')
          }}>
            <label className="db-field">
              <span>Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                {ENQUIRY_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <button type="submit" className="db-btn db-btn-primary" disabled={busy || status === enquiry.status} style={{ marginTop: 12 }}>Save status</button>
          </form>
        </section>

        <section className="db-card db-card-wide">
          <div className="db-card-head"><h2>Follow-up</h2></div>
          {openFollowUps.length > 0 && (
            <div className="db-list" style={{ marginBottom: 18 }}>
              {openFollowUps.map((item) => (
                <div className="db-row" key={item.id}>
                  <div className="db-row-main">
                    <strong className="db-row-title">{item.note || 'Follow-up'}</strong>
                    <span className="db-row-meta">{dueLabel(item)}</span>
                  </div>
                  <span className="db-row-ref">{followUpState(item)}</span>
                  <span>
                    <button type="button" className="db-btn" onClick={() => {
                      setEditingFollowUp(item.id)
                      setFollowUpDate(item.due_at.slice(0, 10))
                      setFollowUpNote(item.note)
                    }}>Reschedule</button>
                    {' '}
                    <button type="button" className="db-btn db-btn-primary" disabled={busy} onClick={() => void run(() => completeFollowUp(item.id), 'Follow-up completed.')}>Complete</button>
                  </span>
                </div>
              ))}
            </div>
          )}
          <form onSubmit={submitFollowUp} className="db-form-two">
            <label className="db-field"><span>{editingFollowUp ? 'New date' : 'Follow-up date'}</span><input type="date" value={followUpDate} onChange={(event) => setFollowUpDate(event.target.value)} required /></label>
            <label className="db-field"><span>Reminder</span><input value={followUpNote} onChange={(event) => setFollowUpNote(event.target.value)} placeholder="What needs to happen?" /></label>
            <button type="submit" className="db-btn db-btn-primary" disabled={busy}>{editingFollowUp ? 'Save change' : 'Add follow-up'}</button>
          </form>
        </section>

        <section className="db-card db-card-wide">
          <div className="db-card-head"><h2>Internal notes</h2><span className="db-kpi-note">Staff only</span></div>
          <form onSubmit={submitNote} className="db-grid" style={{ gap: 10 }}>
            <label className="db-field"><span>New note</span><textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Internal context for the sales desk" required /></label>
            <button type="submit" className="db-btn db-btn-primary" disabled={busy}>Save note</button>
          </form>
          <div className="db-section">
            {notes.length === 0 ? <p className="db-note">No internal notes yet.</p> : notes.slice().reverse().map((item) => (
              <div className="db-note" key={item.id}>
                <p>{item.body}</p>
                <small>{formatDateTime(item.created_at)}{item.author_email ? ` · ${item.author_email}` : ''}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="db-card db-card-wide">
          <div className="db-card-head"><h2>Activity</h2></div>
          {activity.length === 0 ? <p className="db-note">No activity recorded.</p> : (
            <div className="db-activity">
              {activity.map((item) => (
                <div className="db-activity-item" key={item.id}>
                  <span className="db-row-ref">{item.action}</span>
                  <div>
                    <strong>
                      {item.previous_status && item.new_status
                        ? `${item.previous_status} → ${item.new_status}`
                        : item.detail || item.action}
                    </strong>
                    <small>{formatDateTime(item.created_at)}{item.actor_email ? ` · ${item.actor_email}` : ''}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

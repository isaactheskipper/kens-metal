import { ENQUIRY_STATUSES, emptyFilters, IN_PROGRESS_STATUSES, type Enquiry, type EnquiryFilters, type FollowUp } from './types.ts'

export function statusTone(status: string) {
  const map: Record<string, string> = {
    'Received': 'new',
    'Under Review': 'review',
    'Quotation in Progress': 'progress',
    'Quotation Sent': 'sent',
    'Approved': 'won',
    'In Production': 'production',
    'Completed': 'completed',
    'Declined': 'lost',
  }
  return map[status] ?? 'new'
}

export function calculateKpis(items: Enquiry[]) {
  const byStatus = (status: string) => items.filter((item) => item.status === status).length
  return {
    total: items.length,
    new: byStatus('Received'),
    inProgress: items.filter((item) => (IN_PROGRESS_STATUSES as readonly string[]).includes(item.status)).length,
    sent: byStatus('Quotation Sent'),
    approved: byStatus('Approved'),
    completed: byStatus('Completed'),
  }
}

export function quantityFor(item: Enquiry) {
  const row = item.specifications.find((spec) => spec.label === 'Quantity' || spec.label === 'Sample quantity')
  return row?.value ?? ''
}

export function isValidStatus(value: string) {
  return (ENQUIRY_STATUSES as readonly string[]).includes(value)
}

export function parseLocalDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export type FollowUpState = 'completed' | 'overdue' | 'due' | 'upcoming'

export function followUpState(followUp: FollowUp, now = new Date()): FollowUpState {
  if (followUp.completed) return 'completed'
  const due = parseLocalDate(followUp.due_at)
  if (!due) return 'upcoming'
  const today = startOfLocalDay(now).getTime()
  const dueDay = startOfLocalDay(due).getTime()
  if (dueDay < today) return 'overdue'
  if (dueDay === today) return 'due'
  return 'upcoming'
}

export function filterEnquiries(items: Enquiry[], filters: EnquiryFilters = emptyFilters) {
  const query = filters.search.trim().toLowerCase()
  const from = filters.from ? startOfLocalDay(parseLocalDate(filters.from) ?? new Date(NaN)).getTime() : null
  const to = filters.to ? startOfLocalDay(parseLocalDate(filters.to) ?? new Date(NaN)).getTime() : null
  const filtered = items.filter((item) => {
    if (filters.status && item.status !== filters.status) return false
    if (filters.group === 'in-progress'
      && !(IN_PROGRESS_STATUSES as readonly string[]).includes(item.status)) return false
    if (filters.projectType && item.project_type !== filters.projectType) return false
    if (query) {
      const haystack = [item.reference, item.customer_name, item.phone, item.company, item.title,
        item.description, item.project_label].join(' ').toLowerCase()
      if (!haystack.includes(query)) return false
    }
    const created = parseLocalDate(item.created_at)?.getTime()
    if (from != null && Number.isFinite(from) && (created == null || created < from)) return false
    if (to != null && Number.isFinite(to) && (created == null || created > to + 86_399_000)) return false
    return true
  })
  return filtered.sort((a, b) => {
    const diff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    return filters.sort === 'oldest' ? -diff : diff
  })
}

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const pages = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(Math.max(1, page), pages)
  return {
    items: items.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    pages,
  }
}

export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = parseLocalDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-KE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return '—'
  const date = parseLocalDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-KE', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date)
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function safeFilename(name: string) {
  const base = name.split(/[\\/]/).pop() ?? 'file'
  return base.replace(/[^A-Za-z0-9._-]/g, '_').replace(/_{2,}/g, '_').slice(0, 120) || 'file'
}

/** React escapes markup; this removes control characters and caps length for storage. */
export function safeText(value: string, max = 4000) {
  const cleaned = Array.from(value)
    .filter((character) => character.charCodeAt(0) >= 32 && character.charCodeAt(0) !== 127)
    .join('')
  return cleaned.trim().slice(0, max)
}

export function dueLabel(followUp: FollowUp, now = new Date()) {
  const state = followUpState(followUp, now)
  if (state === 'completed') return 'Completed'
  if (state === 'overdue') return 'Overdue'
  if (state === 'due') return 'Due today'
  return `Due ${formatDate(followUp.due_at)}`
}

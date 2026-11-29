import { AlertCircle, Inbox, LoaderCircle, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="db-state" role="status">
      <LoaderCircle size={24} aria-hidden="true" />
      <strong>{label}</strong>
    </div>
  )
}

export function EmptyState({ title, description, icon }: { title: string; description: string; icon?: ReactNode }) {
  return (
    <div className="db-state">
      {icon ?? <Inbox size={24} aria-hidden="true" />}
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}

export function NoResultsState() {
  return (
    <div className="db-state">
      <SearchX size={24} aria-hidden="true" />
      <strong>No matching enquiries</strong>
      <p>Try a different search term or clear the filters.</p>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="db-state">
      <AlertCircle size={24} aria-hidden="true" />
      <div className="db-error">{message}</div>
      {onRetry && <button type="button" className="db-btn" onClick={onRetry}>Try again</button>}
    </div>
  )
}

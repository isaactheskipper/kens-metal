import { statusTone } from '../utils.ts'

export function StatusBadge({ status }: { status: string }) {
  return <span className={`db-status is-${statusTone(status)}`}>{status}</span>
}

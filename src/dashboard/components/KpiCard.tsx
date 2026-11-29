import { Link } from 'react-router-dom'

type Props = { label: string; value: number; note: string; to?: string }

export function KpiCard({ label, value, note, to }: Props) {
  const content = (
    <>
      <span className="db-kpi-label">{label}</span>
      <strong className="db-kpi-value">{value}</strong>
      <span className="db-kpi-note">{note}</span>
    </>
  )
  if (to) {
    return (
      <Link className="db-card db-kpi db-kpi-link" to={to} aria-label={`${label}: ${value}. ${note}`}>
        {content}
      </Link>
    )
  }
  return (
    <section className="db-card db-kpi" aria-label={label}>
      {content}
    </section>
  )
}

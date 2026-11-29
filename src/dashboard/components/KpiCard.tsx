export function KpiCard({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <section className="db-card db-kpi" aria-label={label}>
      <span className="db-kpi-label">{label}</span>
      <strong className="db-kpi-value">{value}</strong>
      <span className="db-kpi-note">{note}</span>
    </section>
  )
}

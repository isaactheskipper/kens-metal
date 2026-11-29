import { sectionRows, type QuoteState } from '../utils/quoteBuilder'

type QuoteSummaryProps = {
  state: QuoteState
  files: File[]
}

/** One source of truth for the live panel, review step and generated PDF. */
export function QuoteSummary({ state, files }: QuoteSummaryProps) {
  const rows = sectionRows(state, files)

  return (
    <dl className="qb-summary-list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

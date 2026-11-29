import { sectionRows, type QuoteState } from '../utils/quoteBuilder'

type QuoteSummaryProps = {
  state: QuoteState
  files: File[]
  /** Review step only: group the same rows under clear headings. */
  grouped?: boolean
}

function groupFor(label: string) {
  if (['Project type', 'Project description'].includes(label)) return 'PROJECT'
  if (['Quantity', 'Sample quantity', 'Dimensions', 'Preferred process', 'Material', 'Finish',
    'Installation required', 'Additional specifications', 'Additional notes'].includes(label)) return 'SPECIFICATIONS'
  if (['Location', 'Timeline', 'Urgent', 'Site visit preferred'].includes(label)) return 'LOCATION & TIMING'
  if (['Name', 'Phone', 'Email', 'Company', 'Preferred contact'].includes(label)) return 'CUSTOMER'
  return 'REFERENCE FILES'
}

/** One source of truth for the live panel, review step and generated PDF. */
export function QuoteSummary({ state, files, grouped = false }: QuoteSummaryProps) {
  const rows = sectionRows(state, files)
  const list = (items: Array<[string, string]>) => (
    <dl className="qb-summary-list">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )

  if (!grouped) return list(rows)

  const groups: Array<{ title: string; rows: Array<[string, string]> }> = []
  for (const row of rows) {
    const title = groupFor(row[0])
    const group = groups.find((item) => item.title === title)
    if (group) group.rows.push(row)
    else groups.push({ title, rows: [row] })
  }
  return (
    <div className="qb-review-groups">
      {groups.map((group) => (
        <section className="qb-review-group" key={group.title}>
          <h4>{group.title}</h4>
          {list(group.rows)}
        </section>
      ))}
    </div>
  )
}

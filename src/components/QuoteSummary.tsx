import { PROJECT_TYPES } from '../data/quoteBuilder'
import type { QuoteState } from '../utils/quoteBuilder'

type QuoteSummaryProps = {
  state: QuoteState
  files: File[]
}

export function QuoteSummary({ state, files }: QuoteSummaryProps) {
  const type = PROJECT_TYPES.find((item) => item.id === state.projectType)
  const project = type?.id === 'other' && state.otherType ? `Other — ${state.otherType}` : type?.label
  const dimensions = [state.width, state.height, state.length, state.thickness]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(' × ')
  const rows = [
    ['Project', project],
    ['Description', state.title],
    ['Quantity', state.quantity],
    ['Sample quantity', state.sampleQuantity],
    ['Dimensions', dimensions ? `${dimensions} mm` : ''],
    ['Preferred process', state.method],
    ['Material', state.material],
    ['Finish', state.finish],
    ['Location', [state.county, state.town].filter(Boolean).join(', ')],
    ['Timeline', state.timeline],
    ['Customer', state.name],
    ['Phone', state.phone],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]))

  return (
    <dl className="qb-summary-list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      <div>
        <dt>References</dt>
        <dd>{files.length ? `${files.length} file${files.length === 1 ? '' : 's'} selected` : 'None'}</dd>
      </div>
    </dl>
  )
}

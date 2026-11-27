type TimelineItem = {
  year: string
  text: string
}

type TimelineProps = {
  items: TimelineItem[]
}

export function Timeline({ items }: TimelineProps) {
  return (
    <div className="timeline">
      {items.map((item) => (
        <div className="timeline-item" key={item.year}>
          <span className="timeline-year">{item.year}</span>
          <p>{item.text}</p>
        </div>
      ))}
    </div>
  )
}

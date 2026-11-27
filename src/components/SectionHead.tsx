import { ReactNode } from 'react'

type SectionHeadProps = {
  label: string
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  id?: string
}

export function SectionHead({ label, title, children, action, id }: SectionHeadProps) {
  return (
    <div className="section-head" id={id}>
      <div className="section-title">
        <span className="mono-label">{label}</span>
        <h2>{title}</h2>
      </div>
      {(children || action) && (
        <div className="section-aside">
          {children}
          {action}
        </div>
      )}
    </div>
  )
}

import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function PageHeader({ breadcrumbs, title, lead, aside, children }: {
  breadcrumbs: { label: string; to?: string }[]
  title: string
  lead?: string | ReactNode
  aside?: { label: string; value: ReactNode }[]
  children?: ReactNode
}) {
  return (
    <section className="section">
      <div className="container">
        {breadcrumbs.length > 0 && (
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} style={{ display: 'contents' }}>
                {index > 0 && <span aria-hidden="true">/</span>}
                {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span>{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}

        <h1>{title}</h1>

        {lead && <p className="lead">{lead}</p>}

        {aside && aside.length > 0 && (
          <div className="page-hero-aside">
            {aside.map((row, i) => (
              <div className="aside-row" key={i}>
                <span>{row.label}</span>
                <span>{row.value}</span>
              </div>
            ))}
          </div>
        )}

        {children}
      </div>
    </section>
  )
}
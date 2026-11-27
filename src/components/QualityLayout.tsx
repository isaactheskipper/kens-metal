import { ReactNode } from 'react'

type QualityLayoutProps = {
  children: ReactNode
}

export function QualityLayout({ children }: QualityLayoutProps) {
  return (
    <section className="section">
      <div className="quality-layout">
        {children}
      </div>
    </section>
  )
}

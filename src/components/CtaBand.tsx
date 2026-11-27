import { Link } from 'react-router-dom'
import { ArrowUpRight, Phone } from 'lucide-react'
import { site, telHref } from '../data/site'

type CtaBandProps = {
  title?: string
  copy?: string
  primaryLabel?: string
  primaryTo?: string
}

export function CtaBand({
  title = 'Send the specification.',
  copy = 'Tell the sales desk the grade, form, size and quantity. If you are not sure of the grade, describe the application and we will start there.',
  primaryLabel = 'Request a quote',
  primaryTo = '/quote',
}: CtaBandProps) {
  return (
    <section className="cta-band dark-band">
      <div className="container cta-inner">
        <div>
          <span className="mono-label">Next step</span>
          <h2 style={{ marginTop: 18 }}>{title}</h2>
        </div>
        <div className="cta-side">
          <p>{copy}</p>
          <div className="cta-actions">
            <Link to={primaryTo} className="btn btn-signal">
              {primaryLabel}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <a href={telHref(site.contacts.salesHotlines[0])} className="btn btn-ghost-light">
              <Phone size={15} aria-hidden="true" />
              Call sales
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

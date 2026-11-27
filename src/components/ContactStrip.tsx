import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, Phone } from 'lucide-react'
import { site, telHref } from '../data/site'

export function contactStrip() {
  return (
    <section className="section-sm">
      <div className="contact-strip dark-band">
        <div>
          <span className="mono-label">Next step</span>
          <h2>Send the specification.</h2>
          <p>
            Tell the sales desk the grade, form, size and quantity. If you are not sure of
            the grade, describe the application and we will start there.
          </p>
        </div>
        <div>
          <Link to="/quote" className="btn btn-signal">
            Request a quote
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <a href={telHref(site.contacts.salesMobile[0])}>
            <Phone size={15} aria-hidden="true" />
            {site.contacts.salesMobile[0]}
          </a>
          <a href={`mailto:${site.contacts.salesEmail}`}>
            <Mail size={15} aria-hidden="true" />
            {site.contacts.salesEmail}
          </a>
        </div>
      </div>
    </section>
  )
}
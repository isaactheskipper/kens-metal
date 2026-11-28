import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { CtaBand } from '../components/CtaBand'
import { FormShell } from '../components/formShell'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { site, telHref } from '../data/site'

export default function QuotePage() {
  return (
    <>
      <SEO
        title='Request a quote — Kens Metal Industries'
        description='Send a material specification to the Kens Metal Industries sales desk in Nairobi for a quotation on steels, stainless, copper alloys, aluminium and engineering plastics'
        path='/quote'
        image='/images/hero-1400.webp'
      />

      <PageHero
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Request a quote' }]}
        label='Enquiry / material quotation'
        title='Request a quotation'
        lead='Send the grade, form, size and quantity. If the grade is uncertain, describe the application and the sales desk will start there.'
        aside={[
          { label: 'Sales desk', value: site.contacts.salesMobile[0] },
          { label: 'Email', value: site.contacts.salesEmail },
          { label: 'Processing', value: <Link to="/service-request">Services enquiry</Link> },
        ]}
      />

      <section className="section-sm">
        <div className="container">
          <FormShell
            support={
              <div className="quote-support">
                <span className="mono-label">Sales desk</span>
                <h2>We need a few details</h2>
                <p>
                  A material quotation is based on the specification. Include as much of the
                  following as you can, and contact the desk if a grade is uncertain.
                </p>
                <ul className="quote-support-list">
                  <li><strong>Material</strong> — family or product name.</li>
                  <li><strong>Grade</strong> — grade name or equivalent standard.</li>
                  <li><strong>Dimensions</strong> — form, thickness and size.</li>
                  <li><strong>Quantity</strong> — weight, length or piece count.</li>
                  <li><strong>Application</strong> — what the material will be used for.</li>
                </ul>
                <div className="quote-support-contact">
                  <a href={telHref(site.contacts.salesMobile[0])}>
                    <Phone size={17} aria-hidden="true" />
                    {site.contacts.salesMobile[0]}
                  </a>
                  <a href={`mailto:${site.contacts.salesEmail}`}>
                    <Mail size={17} aria-hidden="true" />
                    {site.contacts.salesEmail}
                  </a>
                  <a href={site.directions} target="_blank" rel="noreferrer">
                    <MapPin size={17} aria-hidden="true" />
                    Off Enterprise Road, Industrial Area, Nairobi
                  </a>
                </div>
                <div className="quote-support-links">
                  <Link to="/quote-builder" className="link-arrow">
                    Build a project request
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                  <Link to="/weight-calculator" className="link-arrow">
                    Estimate weight first
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                  <Link to="/service-request" className="link-arrow">
                    Enquire about a service
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
                <p className="quote-support-note">
                  This is an independent concept form. No submission is sent to a server; use the
                  phone or email links for a real enquiry.
                </p>
              </div>
            }
          />
        </div>
      </section>

      <CtaBand />
    </>
  )
}

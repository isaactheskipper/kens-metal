import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { CtaBand } from '../components/CtaBand'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, Phone } from 'lucide-react'
import { site, telHref, whatsappHref, mailtoHref } from '../data/site'

export default function ContactPage() {
  return (
    <>
      <SEO
        title='Contact Kens Metal Industries'
        description='Contact the Kens Metal Industries sales desk in Nairobi: phone, WhatsApp, email and directions to the Industrial Area premises'
        path='/contact'
        image='/images/company-building.png'
      />

      <PageHero
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
        label='Sales desk'
        title='Start with a specification'
        lead='Call, email or WhatsApp the sales team for grade enquiries, cutting requests and catalogue information.'
        aside={[
          { label: 'Sales', value: site.contacts.salesMobile[0] },
          { label: 'Email', value: site.contacts.salesEmail },
          { label: 'Address', value: 'Industrial Area, Nairobi' },
        ]}
      />

      <section className="section-sm">
        <div className="container">
          <div className="contact-strip">
            <div>
              <span className="mono-label">Next step</span>
              <h2 className="contact-big">Send the specification.</h2>
              <p>
                Tell the sales desk the grade, form, size and quantity. If the grade is
                uncertain, describe the application and they will start there.
              </p>
            </div>
            <div className="contact-actions">
              <Link to="/quote" className="btn btn-signal">
                Request a quote
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <a href={telHref(site.contacts.salesMobile[0])} className="btn btn-outline">
                <Phone size={16} aria-hidden="true" />
                {site.contacts.salesMobile[0]}
              </a>
              <a
                href={whatsappHref(site.contacts.whatsapp[0])}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
              >
                <Mail size={16} aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <span className="mono-label">Contact details</span>
          <h2 style={{ margin: '16px 0 32px' }}>Sales desk, finance and export</h2>
          <div className="channel-grid">
            <div className="channel-card">
              <h2>Sales desk</h2>
              <p>General enquiries and grade requests.</p>
              <div className="channel-links">
                <a href={telHref(site.contacts.salesMobile[0])}>
                  <Phone size={18} aria-hidden="true" />
                  {site.contacts.salesMobile[0]}
                </a>
                <a href={telHref(site.contacts.salesMobile[1])}>
                  <Phone size={18} aria-hidden="true" />
                  {site.contacts.salesMobile[1]}
                </a>
                <a href={mailtoHref(site.contacts.salesEmail, 'Website enquiry')}>
                  <Mail size={18} aria-hidden="true" />
                  {site.contacts.salesEmail}
                </a>
              </div>
            </div>
            <div className="channel-card">
              <h2>Finance</h2>
              <p>Invoices, accounts and payments.</p>
              <div className="channel-links">
                <a href={telHref(site.contacts.financeSwitchboard[0])}>
                  <Phone size={18} aria-hidden="true" />
                  {site.contacts.financeSwitchboard[0]}
                </a>
                <a href={`mailto:${site.contacts.financeEmail}`}>
                  <Mail size={18} aria-hidden="true" />
                  {site.contacts.financeEmail}
                </a>
              </div>
            </div>
            <div className="channel-card">
              <h2>Exports &amp; imports</h2>
              <p>International shipping and customs.</p>
              <div className="channel-links">
                <a href={telHref(site.contacts.exports[2])}>
                  <Phone size={18} aria-hidden="true" />
                  {site.contacts.exports[2]}
                </a>
                <a href={telHref(site.contacts.exports[3])}>
                  <Phone size={18} aria-hidden="true" />
                  {site.contacts.exports[3]}
                </a>
                <a href={`mailto:${site.contacts.exportsEmail}`}>
                  <Mail size={18} aria-hidden="true" />
                  {site.contacts.exportsEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="location-panel">
            <div className="location-copy">
              <span className="mono-label">Office</span>
              <h2>Off Enterprise Road, Industrial Area, Nairobi</h2>
              <address>
                Kens Metal Industries Ltd
                <br />
                Off Enterprise Road, Industrial Area
                <br />
                Nairobi, Kenya
                <br />
                {site.address.postal}
              </address>
              <a href={site.directions} target="_blank" rel="noreferrer" className="link-arrow">
                View on Google Maps
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
            <div className="location-media">
              <img
                src={`${import.meta.env.BASE_URL}images/company-building.png`}
                alt="Kens Metal Industries premises in Industrial Area, Nairobi"
                width={1200}
                height={800}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  )
}

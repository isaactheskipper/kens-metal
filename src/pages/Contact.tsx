import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { CtaBand } from '../components/CtaBand'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, Phone } from 'lucide-react'
import { site, telHref, whatsappHref, mailtoHref } from '../data/site'

// Lucide does not export a WhatsApp icon; use the official glyph as a clean inline SVG.
const WhatsAppIcon = (
  <svg
    aria-hidden='true'
    focusable='false'
    width={16}
    height={16}
    viewBox='0 0 24 24'
  >
    <path
      fill='currentColor'
      d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'
    />
  </svg>
)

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
                aria-label='Kens Metal Industries on WhatsApp'
              >
                {WhatsAppIcon}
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
              <Link to="/quote-builder" className="link-arrow">
                Start your project
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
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

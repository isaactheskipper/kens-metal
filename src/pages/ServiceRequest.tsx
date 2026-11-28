import { useState, type FormEvent } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ArrowUpRight, Phone } from 'lucide-react'
import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { services, getService, subservicesFor } from '../data/services'
import { site, telHref, mailtoHref } from '../data/site'

export default function ServiceRequest() {
  const [params] = useSearchParams()
  const requestedService = params.get('service') ?? ''
  const requestedSub = params.get('sub') ?? ''
  const validService = getService(requestedService) ? requestedService : ''
  const validSubs = subservicesFor(validService)
  const validSub = validSubs.some((item) => item.slug === requestedSub) ? requestedSub : ''

  const [service, setService] = useState(validService)
  const [subservice, setSubservice] = useState(validSub)
  const [sent, setSent] = useState(false)

  const subsections = subservicesFor(service)
  const selectedService = getService(service)
  const selectedSub = subsections.find((item) => item.slug === subservice)
  const enquirySubject = `Service enquiry — ${selectedSub?.title ?? selectedService?.label ?? 'Services'}`

  const handleServiceChange = (value: string) => {
    setService(value)
    setSubservice('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const get = (key: string) => String(data.get(key) ?? '').trim()
    const lines = [
      `Service: ${selectedService?.label ?? ''}`,
      `Specific service: ${selectedSub?.title ?? (selectedService?.label ?? '')}`,
      `Name: ${get('name')}`,
      `Company: ${get('company') || '—'}`,
      `Email: ${get('email')}`,
      `Phone: ${get('phone') || '—'}`,
      `Material: ${get('material') || '—'}`,
      `Grade: ${get('grade') || '—'}`,
      `Dimensions / thickness: ${get('dimensions') || '—'}`,
      `Quantity: ${get('quantity') || '—'}`,
      `Application: ${get('application') || '—'}`,
      `Work required: ${get('details') || '—'}`,
      '',
      'This enquiry was prepared on the Kens Metal Industries concept website. No data has been submitted to a server.',
    ]
    window.location.href = mailtoHref(site.contacts.salesEmail, enquirySubject, lines.join('\n'))
    setSent(true)
  }

  return (
    <>
      <SEO
        title='Request a service — Kens Metal Industries'
        description='Enquire about cutting, casting, forging, extrusion or spectrometer analysis services at Kens Metal Industries Nairobi.'
        path='/service-request'
        image='/images/cutting-1200.webp'
      />

      <PageHero
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Services', to: '/services' }, { label: 'Request a service' }]}
        label='Services / enquiry'
        title='Request a service'
        lead='Tell us what work you need done. Choose the service and process, then describe the material, dimensions and quantity.'
        aside={[
          { label: 'Services', value: String(services.length).padStart(2, '0') },
          { label: 'Sales desk', value: site.contacts.salesMobile[0] },
          { label: 'Material quotes', value: <Link to="/quote">Use the quote form</Link> },
        ]}
      />

      <section className="section-sm">
        <div className="container calc-layout">
          <form className="calc-panel service-form" onSubmit={handleSubmit}>
            <div className="calc-panel-head">
              <span className="mono-label">Service enquiry</span>
              <h2>Describe the work</h2>
              <p>This form is for processing and fabrication services. For stocked material prices, use the material quotation form.</p>
            </div>

            <div className="calc-grid">
              <div className="field">
                <label className="field-label" htmlFor="sr-name">Full name <span className="req">*</span></label>
                <input id="sr-name" name="name" type="text" required autoComplete="name" placeholder="e.g. John Smith" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="sr-company">Company <span className="optional">(optional)</span></label>
                <input id="sr-company" name="company" type="text" autoComplete="organization" placeholder="Company name" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="sr-email">Email <span className="req">*</span></label>
                <input id="sr-email" name="email" type="email" required autoComplete="email" placeholder="name@company.co.ke" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="sr-phone">Phone <span className="optional">(optional)</span></label>
                <input id="sr-phone" name="phone" type="tel" autoComplete="tel" placeholder="+254 …" />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="sr-service">Service category <span className="req">*</span></label>
                <select
                  id="sr-service"
                  name="service"
                  required
                  value={service}
                  onChange={(event) => handleServiceChange(event.target.value)}
                >
                  <option value="">Select a service</option>
                  {services.map((item) => (
                    <option key={item.slug} value={item.slug}>{item.label}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="sr-sub">Specific service</label>
                <select id="sr-sub" name="sub" value={subservice} onChange={(event) => setSubservice(event.target.value)}>
                  {subsections.length > 0 ? (
                    <>
                      <option value="">Select a process</option>
                      {subsections.map((item) => (
                        <option key={item.slug} value={item.slug}>{item.title}</option>
                      ))}
                    </>
                  ) : (
                    <option value="">{service ? selectedService?.label : 'Select a category first'}</option>
                  )}
                </select>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="sr-material">Material</label>
                <input id="sr-material" name="material" type="text" placeholder="e.g. mild steel, stainless 304" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="sr-grade">Grade <span className="optional">(if known)</span></label>
                <input id="sr-grade" name="grade" type="text" placeholder="e.g. EN24, Grade 316" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="sr-dimensions">Dimensions / thickness</label>
                <input id="sr-dimensions" name="dimensions" type="text" placeholder="e.g. 25 mm plate, 3000 x 1500 mm" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="sr-quantity">Quantity</label>
                <input id="sr-quantity" name="quantity" type="text" placeholder="e.g. 12 pieces, 5 tonnes" />
              </div>
              <div className="field calc-span-2">
                <label className="field-label" htmlFor="sr-application">Intended application</label>
                <input id="sr-application" name="application" type="text" placeholder="e.g. conveyor chute liners" />
              </div>
              <div className="field calc-span-2">
                <label className="field-label" htmlFor="sr-details">Details of work required</label>
                <textarea id="sr-details" name="details" rows={4} placeholder="Describe the operation, tolerances or drawing references" />
              </div>
            </div>

            <button type="submit" className="btn btn-signal btn-block calc-submit">
              Submit service enquiry
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>

            {sent && (
              <p className="form-alert" role="status">
                Your email application should open with the enquiry ready to send. If it did not,
                email <a href={`mailto:${site.contacts.salesEmail}`}>{site.contacts.salesEmail}</a> or
                call {site.contacts.salesMobile[0]}. Nothing has been sent to a server.
              </p>
            )}
          </form>

          <aside className="calc-result">
            <span className="mono-label">Need help?</span>
            <h2>Speak to the service desk</h2>
            <p className="calc-result-note">Tell us the operation, the material and the quantity. Contact the desk to discuss what is needed.</p>
            <dl className="calc-result-list">
              <div><dt>Telephone</dt><dd><a href={telHref(site.contacts.salesMobile[0])}>{site.contacts.salesMobile[0]}</a></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${site.contacts.salesEmail}`}>{site.contacts.salesEmail}</a></dd></div>
              <div><dt>Location</dt><dd>Off Enterprise Road, Industrial Area, Nairobi</dd></div>
              <div><dt>Material quotes</dt><dd><Link to="/quote">Request a quotation</Link></dd></div>
              <div><dt>Weight tool</dt><dd><Link to="/weight-calculator">Weight calculator</Link></dd></div>
            </dl>
            <div className="calc-info">
              <Phone size={16} aria-hidden="true" />
              <p>For drawings or technical specifications, include the details in your enquiry or contact the desk directly.</p>
            </div>
            <Link to="/services" className="link-arrow calc-result-link">
              Explore all services
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>
    </>
  )
}

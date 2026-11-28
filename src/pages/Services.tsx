import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { Picture } from '../components/Picture'
import { CtaBand } from '../components/CtaBand'
import { services } from '../data/services'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

const serviceImages: Record<string, { name: string; alt: string }> = {
  cutting: { name: 'cutting', alt: 'CNC cutting and profiling of steel plate' },
  casting: { name: 'casting', alt: 'Foundry casting operation at Kens Metal Industries' },
  forging: { name: 'steelmill', alt: 'Steel processing and forming equipment' },
  extrusion: { name: 'aluminium', alt: 'Aluminium extrusion profiles' },
  'metal-analysis': { name: 'lab', alt: 'Spectrometer analysis of metal composition' },
}

export default function ServicesPage() {
  return (
    <>
      <SEO
        title='Services — Kens Metal Industries'
        description='Cutting Facilities, Casting Facilities, forging, extrusion and Metal Analysis through Spectrometers in Nairobi for East African industry'
        path='/services'
        image='/images/cutting-1200.webp'
      />

      <PageHero
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Services' }]}
        label='Capability / 05 services'
        title='Five services, one roof'
        lead='Cutting, casting, forging, extrusion and spectrometer analysis — delivered from the same Nairobi facility as the materials themselves.'
        aside={[
          { label: 'Services', value: String(services.length).padStart(2, '0') },
          { label: 'Cutting methods', value: '07' },
          { label: 'Enquiries', value: <Link to="/service-request">Request a service</Link> },
        ]}
      />

      <section className="section-sm">
        <div className="container">
          <div className="service-rows">
            {services.map((service) => (
              <Link key={service.slug} to={`/services/${service.slug}`} className="service-row">
                <span className="service-row-index">{service.index}</span>
                <div>
                  <h3>{service.label}</h3>
                  <p>{service.summary}</p>
                </div>
                <span className="service-caps">
                  {(service.subsections ?? service.capabilities).slice(0, service.subsections ? 7 : 3).map((cap) => {
                    const label = typeof cap === 'string' ? cap : cap.title
                    return <span key={label}>{label}</span>
                  })}
                </span>
                <span className="service-row-arrow">
                  <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {services.map((service, index) => {
        const image = serviceImages[service.slug]
        return (
          <section className="container" id={service.slug} key={service.slug}>
            <div className={`service-detail${index % 2 === 1 ? ' is-reversed' : ''}`}>
              <div className="service-detail-copy">
                <span className="mono-label">Service {service.index} / 05</span>
                <h2>
                  <Link to={`/services/${service.slug}`} className="service-card-title">
                    {service.label}
                  </Link>
                </h2>
                <p>{service.description}</p>

                {service.subsections ? (
                  <div className="service-subsections">
                    <span className="mono-label">Processes</span>
                    <ul>
                      {service.subsections.map((item) => (
                        <li key={item.slug}>
                          <Link to={`/services/${item.slug}`}>
                            {item.title}
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <ul className="capability-list">
                    {service.capabilities.map((cap) => <li key={cap}>{cap}</li>)}
                  </ul>
                )}

                <div className="service-detail-actions">
                  <Link to={`/service-request?service=${service.slug}`} className="btn btn-signal">
                    Request this service
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                  <Link to={`/services/${service.slug}`} className="link-arrow">
                    View service details
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
              {image && (
                <Link
                  to={`/services/${service.slug}`}
                  className="service-detail-media"
                  aria-label={`View ${service.label} details`}
                >
                  <Picture
                    name={image.name}
                    alt={image.alt}
                    sizes="(max-width: 980px) 100vw, 48vw"
                    width={1200}
                    height={900}
                  />
                  <span className="media-tag">{service.label}</span>
                </Link>
              )}
            </div>
            {index < services.length - 1 && <div className="service-divider" />}
          </section>
        )
      })}

      <section className="section-sm paper-2-band">
        <div className="container tool-band">
          <div>
            <span className="mono-label">Engineering tools</span>
            <h2>Estimate material weight</h2>
            <p>Use the weight calculator for round, square, flat, hollow and hexagon sections before requesting a quote.</p>
            <Link to="/quote-builder" className="link-arrow">
              Start your project
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <Link to="/weight-calculator" className="btn btn-outline">
            Open weight calculator
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <CtaBand title='Need a service quotation?' copy='Choose the service and process on the service enquiry form, then send the material, dimensions and quantity to the sales desk.' primaryLabel='Request a service' primaryTo='/service-request' />
    </>
  )
}

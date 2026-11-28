import { useParams, Link } from 'react-router-dom'
import { ArrowUpRight, Phone } from 'lucide-react'
import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { Picture } from '../components/Picture'
import { findServiceEntry, services } from '../data/services'
import { site, telHref } from '../data/site'
import NotFound from './NotFound'

export default function ServiceDetail() {
  const { slug } = useParams()
  const entry = slug ? findServiceEntry(slug) : undefined

  if (!entry) return <NotFound />

  const { service, subservice } = entry
  const requestHref = `/service-request?service=${service.slug}${subservice ? `&sub=${subservice.slug}` : ''}`
  const heading = subservice?.title ?? service.label
  const description = subservice?.description ?? service.description
  const image = subservice?.image ?? service.image
  const imageHeight = image?.name.startsWith('svc-') ? 881 : 900

  return (
    <>
      <SEO
        title={`${heading} — Kens Metal Industries`}
        description={`${description} Enquiries for ${heading} are handled by the Kens Metal Industries sales desk in Nairobi.`}
        path={`/services/${slug}`}
        image={image ? `/images/${image.name}-1200.webp` : '/images/hero-1400.webp'}
      />

      <PageHero
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Services', to: '/services' },
          { label: service.label, to: `/services/${service.slug}` },
          ...(subservice ? [{ label: subservice.title }] : []),
        ]}
        label={subservice ? `${service.label} / process` : `Service ${service.index} / 05`}
        title={heading}
        lead={subservice ? service.label : service.summary}
        aside={[
          { label: 'Category', value: service.label },
          { label: 'Enquiries', value: <Link to={requestHref}>Request this service</Link> },
          { label: 'Sales desk', value: site.contacts.salesMobile[0] },
        ]}
      />

      <section className="section">
        <div className="container service-detail">
          <div className="service-detail-copy">
            <span className="mono-label">{subservice ? service.label : 'Capability'}</span>
            <h2>{heading}</h2>
            <p>{description}</p>
            <div className="service-detail-actions">
              <Link to={requestHref} className="btn btn-signal">
                Request this service
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <a href={telHref(site.contacts.salesMobile[0])} className="link-arrow">
                Call the sales desk
                <Phone size={14} aria-hidden="true" />
              </a>
              <Link to={`/quote-builder?type=${service.slug}`} className="link-arrow">
                Start your project
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {service.subsections && (
              <div className="service-subsections">
                <span className="mono-label">Related {service.label.toLowerCase()}</span>
                <ul>
                  {service.subsections.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={`/services/${item.slug}`}
                        className={item.slug === subservice?.slug ? 'is-active' : ''}
                      >
                        {item.title}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {image && (
            <div className="service-detail-media">
              <Picture
                name={image.name}
                alt={image.alt}
                sizes="(max-width: 980px) 100vw, 48vw"
                width={1200}
                height={imageHeight}
              />
              <span className="media-tag">{heading}</span>
            </div>
          )}
        </div>
      </section>

      <section className="section-sm paper-2-band">
        <div className="container">
          <span className="mono-label">More services</span>
          <h2 style={{ margin: '16px 0 28px' }}>Other capabilities</h2>
          <div className="service-rows">
            {services.filter((item) => item.slug !== service.slug).map((item) => (
              <Link key={item.slug} to={`/services/${item.slug}`} className="service-row">
                <span className="service-row-index">{item.index}</span>
                <div><h3>{item.label}</h3><p>{item.summary}</p></div>
                <span className="service-row-arrow"><ArrowUpRight size={18} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

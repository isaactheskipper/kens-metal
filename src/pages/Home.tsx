import { SEO } from '../components/SEO'
import { CtaBand } from '../components/CtaBand'
import { SectionHead } from '../components/SectionHead'
import { ProductCard } from '../components/ProductCard'
import { GradeFinder } from '../components/GradeFinder'
import { Picture } from '../components/Picture'
import { sectors } from '../data/sectors'
import { products, allGrades } from '../data/products'
import { services } from '../data/services'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Mail, Phone } from 'lucide-react'
import { site, telHref } from '../data/site'

export default function Home() {
  return (
    <>
      <SEO
        title='Kens Metal Industries — engineering materials, Nairobi'
        description='Kens Metal Industries Nairobi: stainless steel, engineering steels, wear plate, mild steel, cast iron, tool steel, aluminium, nylon & copper base alloys — stocked, cut and analysed since 1982'
        path='/'
        image='/images/hero-1400.webp'
      />

      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="hero-media">
          <picture>
            <img
              src={`${import.meta.env.BASE_URL}images/hero-2000.webp`}
              srcSet={`${import.meta.env.BASE_URL}images/hero-2000.webp 2000w, ${import.meta.env.BASE_URL}images/hero-1400.webp 1400w, ${import.meta.env.BASE_URL}images/hero-900.webp 900w`}
              sizes="100vw"
              alt="Kens Metal Industries production floor and stockyard, Nairobi"
              width={2000}
              height={1100}
              fetchPriority="high"
            />
          </picture>
        </div>

        <div className="hero-inner">
          <div className="hero-eyebrow">
            <span>Kens Metal Industries / Est. 1982</span>
            <span>{site.iso} certified</span>
          </div>

          <h1>Engineering materials, stocked in Nairobi.</h1>

          <div className="hero-bottom">
            <p className="hero-lede">
              Nine families of steel, stainless, copper alloys, aluminium and engineering
              plastics — cut, cast and verified for East African industry.
            </p>
            <Link to="/quote-builder" className="link-arrow">
              Start your project
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <div className="hero-actions">
              <Link to="/quote" className="btn btn-signal">
                Request a quote
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <a href={telHref(site.contacts.salesMobile[0])} className="btn btn-ghost-light">
                <Phone size={16} aria-hidden="true" />
                {site.contacts.salesMobile[0]}
              </a>
            </div>
          </div>
        </div>

        <div className="hero-rail">
          <div className="hero-stat">
            <b>{String(products.length).padStart(2, "0")}</b>
            <span>Material families</span>
          </div>
          <div className="hero-stat">
            <b>{allGrades.length}</b>
            <span>Stocked grades</span>
          </div>
          <div className="hero-stat">
            <b>{String(services.length).padStart(2, "0")}</b>
            <span>In-house services</span>
          </div>
          <div className="hero-stat">
            <b>1982</b>
            <span>Established in Nairobi</span>
          </div>
        </div>
      </section>

      {/* ---------- Material index ---------- */}
      <section className="section-sm">
        <div className="container">
          <SectionHead
            label='09 material families'
            title='The material index'
            action={
              <Link to="/products" className="link-arrow">
                View the full index
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            }
          >
            <p>
              Verified chemistry, mechanics and available forms for every family we stock.
              The catalogue is maintained against rotating stock at the Nairobi facility.
            </p>
          </SectionHead>
        </div>
      </section>

      <section className="index-grid">
        {products.slice(0, 6).map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </section>

      {/* ---------- Grade finder ---------- */}
      <section className="section-sm">
        <div className="container">
          <GradeFinder />
        </div>
      </section>

      {/* ---------- Industries ---------- */}
      <section className="sectors">
        <div className="container">
          <SectionHead
            label='Industries served'
            title='Material selected for the job'
          >
            <p>
              From abrasion-resistant plate in mining to hygienic stainless in food and
              pharmaceutical processing — each sector draws on a different part of the index.
            </p>
          </SectionHead>

          <div className="sector-layout">
            <div className="sector-rows">
              {sectors.map((sector) => (
                <div
                  key={sector.slug}
                  className={`sector-row${sector.slug === 'mining' ? ' is-active' : ''}`}
                >
                  <span className="sector-index">{sector.index}</span>
                  <span className="sector-name">{sector.name}</span>
                  <div className="sector-mats">
                    {sector.materials.map((m) => (
                      <span key={m} className="sector-chip">
                        {m}
                      </span>
                    ))}
                  </div>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 10l5 5 5-5M7 14l5-5 5-5" />
                  </svg>
                </div>
              ))}
            </div>

            <div className="sector-visual">
              <Picture
                name="construction"
                alt="Infrastructure construction site in Kenya"
                sizes="(max-width: 980px) 100vw, 44vw"
                width={1200}
                height={1380}
                className="is-active"
              />
              <div className="sector-visual-caption">
                <span>construction &amp; infrastructure</span>
                <br />
                Structural steel, mild steel, cast iron
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Capabilities ---------- */}
      <section className="section">
        <div className="container">
          <SectionHead
            label='Capabilities'
            title='Five services, one roof'
            action={
              <Link to="/services" className="link-arrow">
                Explore services
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            }
          >
            <p>
              Cutting, casting, forging, extrusion and spectrometer analysis — delivered from
              the same Nairobi facility as the materials themselves.
            </p>
          </SectionHead>

          <div className="service-rows">
            {services.map((service) => (
              <div key={service.slug} className="service-row">
                <Link
                  to={`/services/${service.slug}`}
                  className="service-row-mobile-link"
                  aria-label={`View ${service.title} services`}
                />
                <span className="service-row-index">{service.index}</span>
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.summary}</p>
                </div>
                <div className="service-caps">
                  {service.capabilities.slice(0, 3).map((cap) => (
                    <span key={cap}>{cap}</span>
                  ))}
                </div>
                <span className="service-row-arrow">
                  <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Company ---------- */}
      <section className="section paper-2-band">
        <div className="container">
          <div className="split">
            <div className="split-media">
              <img
                src={`${import.meta.env.BASE_URL}images/company-building.png`}
                alt="Kens Metal Industries premises, Industrial Area, Nairobi"
                width={1400}
                height={1000}
                loading="lazy"
              />
              <span className="media-tag">Established 1982</span>
            </div>
            <div className="split-body">
              <span className="mono-label">Company</span>
              <h2>Founded as a foundry. Built into a material index.</h2>
              <p>
                Kens Metal Industries began in 1982 as a sand-casting foundry and machine
                workshop. Pressure die casting, a brass extrusion press and a tool room
                followed; in 1996 the ferrous and non-ferrous stocking business began.
              </p>
              <p>
                Today the company supplies special steels, copper alloys, aluminium and
                engineering plastics across East Africa, with {site.iso} certification
                covering receiving, cutting, analysis and despatch.
              </p>
              <Link to="/about" className="link-arrow">
                About Kens Metal
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section className="section-sm">
        <div className="container">
          <SectionHead label='Sales desk' title='Start with a specification'>
            <p>
              Tell us the grade, form, size and quantity. If the grade is uncertain, describe
              the application and the sales desk will start there.
            </p>
          </SectionHead>
          <div className="channel-grid">
            <div className="channel-card">
              <h2>Call the desk</h2>
              <p>Direct lines during business hours.</p>
              <div className="channel-links">
                <a href={telHref(site.contacts.salesMobile[0])}>
                  <Phone size={18} aria-hidden="true" />
                  {site.contacts.salesMobile[0]}
                </a>
                <a href={telHref(site.contacts.salesHotlines[0])}>
                  <Phone size={18} aria-hidden="true" />
                  {site.contacts.salesHotlines[0]}
                </a>
              </div>
            </div>
            <div className="channel-card">
              <h2>Email the desk</h2>
              <p>Send a drawing or a material enquiry.</p>
              <div className="channel-links">
                <a href={`mailto:${site.contacts.salesEmail}`}>
                  <Mail size={18} aria-hidden="true" />
                  {site.contacts.salesEmail}
                </a>
              </div>
            </div>
            <div className="channel-card">
              <h2>Find us</h2>
              <p>Off Enterprise Road, Industrial Area, Nairobi.</p>
              <div className="channel-links">
                <a href={site.directions} target="_blank" rel="noreferrer">
                  <ArrowUpRight size={18} aria-hidden="true" />
                  View on Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  )
}

import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { Split } from '../components/Split'
import { Timeline } from '../components/Timeline'
import { QualityLayout } from '../components/QualityLayout'
import { CtaBand } from '../components/CtaBand'
import { Picture } from '../components/Picture'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { site } from '../data/site'

const timelineItems = [
  { year: '1982', text: 'Founded as a sand-casting foundry and machine workshop in Nairobi.' },
  { year: '1984', text: 'Added pressure die casting of brass and aluminium, a small brass extrusion press and a tool room.' },
  { year: '1996', text: 'Entered ferrous and non-ferrous stocking; first continuous casting for copper alloys.' },
  { year: '2010s', text: 'Achieved ISO 9001:2015 certification and formalised the quality management system.' },
  { year: 'Today', text: 'A leading East African supplier of engineering materials, with nine stocked families and five in-house services.' },
]

const policies = [
  {
    num: '01',
    title: 'Customer satisfaction',
    text: 'Every order is tracked from specification to despatch. The sales desk confirms grade and form before commitment.',
  },
  {
    num: '02',
    title: 'Manufacturing excellence',
    text: 'CNC cutting to programmed dimensions, spectrometer-verified composition, heat-treated wear plate and foundry processes.',
  },
  {
    num: '03',
    title: 'Process optimisation',
    text: 'Continuous improvement of cutting parameters, material selection and despatch logistics across the facility.',
  },
  {
    num: '04',
    title: 'Continual improvement',
    text: 'Customer feedback informs grade additions and form expansions as the catalogue updates with rotating stock.',
  },
]

export default function AboutPage() {
  return (
    <>
      <SEO
        title='About Kens Metal Industries'
        description='Founded in 1982 as a Nairobi sand-casting foundry, Kens Metal Industries is now a leading East African supplier of engineering materials and ISO 9001:2015 certified'
        path='/about'
        image='/images/company-building.png'
      />

      <PageHero
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About' }]}
        label='Company / Est. 1982'
        title='Kens Metal Industries'
        lead='From a single foundry in Nairobi to a nine-family material index serving East African industry.'
        aside={[
          { label: 'Founded', value: '1982' },
          { label: 'Quality', value: site.iso },
          { label: 'Location', value: 'Industrial Area, Nairobi' },
        ]}
      />

      <section className="section-sm">
        <div className="container">
          <Split>
            <img
              src={`${import.meta.env.BASE_URL}images/company-building.png`}
              alt="Kens Metal Industries premises, Industrial Area, Nairobi"
              width={1400}
              height={1000}
              loading="lazy"
            />
            <div>
              <span className="mono-label">History &amp; development</span>
              <h2 style={{ marginTop: 16 }}>Founded as a foundry, developed into a full-service supplier.</h2>
              <p style={{ marginTop: 20 }}>
                Kens Metal Industries Ltd was founded in 1982 as a sand-casting foundry and
                machine workshop. By 1984 the business added pressure die casting of brass
                and aluminium, a small brass extrusion press and a tool room. The ferrous and
                non-ferrous stocking business began in 1996, followed by the first continuous
                casting for copper alloys.
              </p>
              <p style={{ marginTop: 14 }}>
                Between 1984 and 1996 the main business was brass fittings and decorative
                architectural brass. Today the company distributes and transforms special
                steels, copper alloys, aluminium and engineering plastics for the regional
                market.
              </p>
              <Link to="/products" className="link-arrow" style={{ marginTop: 24 }}>
                Explore the material index
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </Split>
        </div>
      </section>

      <section className="section-sm paper-2-band">
        <div className="container">
          <span className="mono-label">Company timeline</span>
          <h2 style={{ margin: '16px 0 32px' }}>Four decades of capability</h2>
          <Timeline items={timelineItems} />
        </div>
      </section>

      <section className="section" id="quality">
        <div className="container">
          <span className="mono-label">Quality &amp; certification</span>
          <h2 style={{ margin: '16px 0 32px' }}>{site.iso}</h2>
          <QualityLayout>
            <div className="iso-card">
              <img
                src={`${import.meta.env.BASE_URL}images/iso-9001.png`}
                alt="ISO 9001:2015 certification"
                width={200}
                height={200}
                loading="lazy"
              />
              <h3>Certified quality management</h3>
              <p>
                The quality system covers material receiving, cutting, profiling, spectrometer
                analysis and despatch at the Nairobi facility.
              </p>
            </div>
            <div className="policy-grid">
              {policies.map((policy) => (
                <div className="policy-item" key={policy.num}>
                  <span className="policy-num">{policy.num}</span>
                  <h3>{policy.title}</h3>
                  <p>{policy.text}</p>
                </div>
              ))}
            </div>
          </QualityLayout>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <span className="mono-label">Stocked materials</span>
          <h2 style={{ margin: '16px 0 32px' }}>Nine material families</h2>
          <div className="about-values">
            {[
              ['01', 'Special steels', 'Engineering steels EN8, EN9, EN19, EN24 for shafts, gears and structural components.'],
              ['02', 'Stainless & alloys', 'Stainless 304, 316, 309/309S, 205/201A and 430 for corrosion resistance and hygiene.'],
              ['03', 'Wear plate & casting', 'Abrasion-resistant plate and foundry castings for mining, quarrying and sugar.'],
              ['04', 'Mild steel & pipe', 'Structural steel, A106 seamless pipe and hollow bar for construction and fabrication.'],
              ['05', 'Cast iron', 'Grey FC 300 and ductile FE 55006 bars for gears, bases and damping applications.'],
              ['06', 'Tool steel', 'D2, P20 and H13 for dies, moulds and hot-work tooling.'],
              ['07', 'Aluminium', '6063 for extrusions, 1050 for sheet work and 7075 for high-strength applications.'],
              ['08', 'Nylon & plastics', 'PA6, POM C and PTFE rods and sheets for seals, bearings and electrical insulation.'],
              ['09', 'Copper base alloys', 'Pure copper, LG2 bronze, AB2 aluminium bronze, PB1 phosphor bronze and brass.'],
            ].map(([num, title, text]) => (
              <div className="about-value" key={num}>
                <span className="av-num">{num}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="about-gallery">
            <figure className="ag-large">
              <Picture
                name="workshop"
                widths={[600, 900, 1400]}
                alt="Kens Metal workshop and production floor"
                sizes="(max-width: 980px) 100vw, 58vw"
                width={1400}
                height={875}
              />
            </figure>
            <figure className="ag-small">
              <Picture
                name="casting-wide"
                widths={[600, 900, 1400]}
                alt="Casting and continuous casting operation"
                sizes="(max-width: 980px) 100vw, 34vw"
                width={1400}
                height={1750}
              />
            </figure>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  )
}

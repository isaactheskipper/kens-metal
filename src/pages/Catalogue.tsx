import { useState, type FormEvent } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ArrowUpRight, Phone } from 'lucide-react'
import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { site, mailtoHref, telHref } from '../data/site'

const CATALOGUES = [
  {
    value: 'engineering',
    label: 'Engineering Catalogue',
    description:
      'Material families, grades, chemistry and mechanical data for steels, stainless, copper alloys, aluminium and engineering plastics.',
    directLabel: 'Open official PDF',
    directHref: 'https://www.kensmetal.co.ke/pdf/kensmetal-catalogue-2026.pdf',
  },
  {
    value: 'ironmongery',
    label: 'Brass/Aluminium Ironmongery Catalogue',
    description:
      'The brass and aluminium ironmongery range, published by Kens Metal as an online flipbook. No direct PDF is published for this catalogue.',
    directLabel: 'View online catalogue',
    directHref: 'https://www.kensmetal.co.ke/pdf/brasswares/',
  },
] as const

type CatalogueValue = (typeof CATALOGUES)[number]['value']

export default function Catalogue() {
  const [params] = useSearchParams()
  const requested = params.get('catalogue')
  const initial: CatalogueValue =
    requested === 'engineering' || requested === 'ironmongery' ? requested : 'engineering'

  const [catalogue, setCatalogue] = useState<CatalogueValue>(initial)
  const [notice, setNotice] = useState<string | null>(null)

  const selected = CATALOGUES.find((item) => item.value === catalogue) ?? CATALOGUES[0]

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const get = (key: string) => String(data.get(key) ?? '').trim()

    const lines = [
      `Catalogue requested: ${selected.label}`,
      `Company: ${get('company') || '—'}`,
      `Full name: ${get('name')}`,
      `Email: ${get('email')}`,
      `Phone: ${get('phone') || '—'}`,
      `Additional information: ${get('details') || '—'}`,
      '',
      'This request was prepared on the Kens Metal Industries redesign concept website. The website did not send it to a server.',
    ]

    window.location.href = mailtoHref(
      site.contacts.exportsEmail,
      `Catalogue request — ${selected.label}`,
      lines.join('\n'),
    )

    setNotice(
      'Your email application should open with the catalogue request ready to send. If it did not, email ' +
        site.contacts.exportsEmail +
        ' or call ' +
        site.contacts.salesMobile[0] +
        '. The website has not sent anything to a server.',
    )
  }

  return (
    <>
      <SEO
        title='Catalogues — Kens Metal Industries'
        description='Access the official Kens Metal Engineering Catalogue and Brass/Aluminium Ironmongery Catalogue, or request a copy from the sales desk.'
        path='/catalogue'
        image='/images/hero-1400.webp'
      />

      <PageHero
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Catalogues' }]}
        label='Resources / catalogues'
        title='Product catalogues'
        lead='Browse the official Kens Metal catalogues or ask the sales desk to send the one you need.'
        aside={[
          { label: 'Catalogues', value: '02' },
          { label: 'Email', value: site.contacts.exportsEmail },
          { label: 'Sales desk', value: site.contacts.salesMobile[0] },
        ]}
      />

      <section className="section-sm">
        <div className="container">
          <div className="calc-grid">
            {CATALOGUES.map((item, index) => (
              <div className="channel-card" key={item.value}>
                <span className="mono-label">Catalogue 0{index + 1} / 02</span>
                <h2>{item.label}</h2>
                <p>{item.description}</p>
                <div className="contact-actions">
                  <a
                    href={item.directHref}
                    target='_blank'
                    rel='noreferrer'
                    className='btn btn-signal'
                  >
                    {item.directLabel}
                    <ArrowUpRight size={16} aria-hidden='true' />
                  </a>
                  <Link to={`/catalogue?catalogue=${item.value}`} className='btn btn-outline'>
                    Request by email
                  </Link>
                </div>
                <p className='form-note'>
                  The resource above opens on the official Kens Metal website.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='section-sm'>
        <div className='container calc-layout'>
          <form className='calc-panel' onSubmit={handleSubmit}>
            <div className='calc-panel-head'>
              <span className='mono-label'>Catalogue request</span>
              <h2>Request a catalogue</h2>
              <p>
                Select the catalogue you need and enter your details. Your email application
                will open with the complete request ready to send.
              </p>
            </div>

            <div className='calc-grid'>
              <div className='field calc-span-2'>
                <label className='field-label' htmlFor='catalogue-request'>Catalogue</label>
                <select
                  id='catalogue-request'
                  name='catalogue'
                  value={catalogue}
                  onChange={(event) => setCatalogue(event.target.value as CatalogueValue)}
                >
                  {CATALOGUES.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>
              </div>

              <div className='field'>
                <label className='field-label' htmlFor='catalogue-name'>Full name <span className='req'>*</span></label>
                <input id='catalogue-name' name='name' type='text' required autoComplete='name' placeholder='e.g. John Smith' />
              </div>
              <div className='field'>
                <label className='field-label' htmlFor='catalogue-company'>Company <span className='optional'>(optional)</span></label>
                <input id='catalogue-company' name='company' type='text' autoComplete='organization' placeholder='Company name' />
              </div>
              <div className='field'>
                <label className='field-label' htmlFor='catalogue-email'>Email <span className='req'>*</span></label>
                <input id='catalogue-email' name='email' type='email' required autoComplete='email' placeholder='name@company.co.ke' />
              </div>
              <div className='field'>
                <label className='field-label' htmlFor='catalogue-phone'>Phone <span className='optional'>(optional)</span></label>
                <input id='catalogue-phone' name='phone' type='tel' autoComplete='tel' placeholder='+254 …' />
              </div>
              <div className='field calc-span-2'>
                <label className='field-label' htmlFor='catalogue-details'>Additional information <span className='optional'>(optional)</span></label>
                <textarea id='catalogue-details' name='details' rows={3} placeholder='Anything else the sales desk should know' />
              </div>
            </div>

            <button type='submit' className='btn btn-signal btn-block calc-submit'>
              Submit catalogue request
              <ArrowUpRight size={16} aria-hidden='true' />
            </button>

            {notice && <p className='form-note' role='status'>{notice}</p>}
          </form>

          <aside className='calc-result'>
            <span className='mono-label'>Direct contact</span>
            <h2>Prefer to ask directly?</h2>
            <p className='calc-result-note'>
              The sales desk can confirm which catalogue you need and send it to you.
            </p>
            <dl className='calc-result-list'>
              <div><dt>Email</dt><dd><a href={`mailto:${site.contacts.exportsEmail}`}>{site.contacts.exportsEmail}</a></dd></div>
              <div><dt>Telephone</dt><dd><a href={telHref(site.contacts.salesMobile[0])}>{site.contacts.salesMobile[0]}</a></dd></div>
              <div><dt>Location</dt><dd>Off Enterprise Road, Industrial Area, Nairobi</dd></div>
              <div><dt>Materials</dt><dd><Link to='/products'>View the material index</Link></dd></div>
              <div><dt>Enquiries</dt><dd><Link to='/quote'>Material quotation</Link></dd></div>
            </dl>
            <div className='calc-info'>
              <Phone size={16} aria-hidden='true' />
              <p>For anything not covered by a catalogue, call the desk or send your specification by email.</p>
            </div>
            <Link to='/contact' className='link-arrow calc-result-link'>
              All contact channels
              <ArrowUpRight size={14} aria-hidden='true' />
            </Link>
          </aside>
        </div>
      </section>
    </>
  )
}

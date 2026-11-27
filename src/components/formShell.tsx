import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { site, telHref } from '../data/site'

export function FormShell({
  aside,
  support,
}: {
  aside?: { label: string; value: ReactNode }[]
  support?: ReactNode
}) {
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitted(true)

    const form = event.currentTarget
    const formData = new FormData(form)
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const phone = formData.get('phone') as string
    const grade = formData.get('grade') as string
    const quantity = formData.get('quantity') as string
    const application = formData.get('application') as string

    try {
      // Honest feedback — concept contact form, no fake backend
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          grade,
          quantity,
          application,
          concept: true,
        }),
      })

      if (!response.ok) throw new Error('Network error')

      setSubmitted(true)
    } catch {
      setError(
        'Could not send — the form is a concept placeholder. Please email ' +
          site.contacts.salesEmail +
          ' or call ' +
          site.contacts.salesMobile[0] +
          '.'
      )
      setSubmitted(false)
    }
  }

  if (submitted) {
    return (
      <section>
        <div className="form-shell">
          <div className="form-panel">
            <h2>Thanks for requesting a quote</h2>
            <p>
              We have received your specification request. The sales desk will confirm
              grade availability and provide a written quotation within one business day.
            </p>
            <p className="form-success">
              <strong>Concept reference:</strong> KENS-ENQUIRY
            </p>
            <div className="form-success">
              <p className="success-detail">
                We will contact you at <a href={`mailto:${site.contacts.salesEmail}`}>{site.contacts.salesEmail}</a> or on {site.contacts.salesMobile[0]}. If you need to discuss urgently, call +254 751 914171.
              </p>
            </div>
            <div className="success-actions">
              <Link to="/contact" className="btn btn-ghost-light">
                Back to contact
              </Link>
              <a href={telHref(site.contacts.salesMobile[0])} className="btn btn-signal">
                Call now
              </a>
            </div>
          </div>

          <div className="form-aside">
            {support ?? aside?.map((row, i) => (
              <div key={i} className="form-aside-card">
                <h3>{row.label}</h3>
                <p>{row.value}</p>
                <a
                  href={telHref(site.contacts.salesMobile[0])}
                  className="btn btn-signal"
                >
                  Call now
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section>
      <div className="form-shell">
        <div className="form-panel">
          <span className="mono-label">Material enquiry</span>
          <h2 style={{ marginTop: 14 }}>Request a quotation</h2>
          <p className="form-note">
            This is a concept contact form. Submitting confirms you understand Kens Metal
            Industries Ltd has not approved, commissioned or authorised this website.
          </p>

          <form onSubmit={handleSubmit} aria-label="Quote request form">
            <div className="field">
              <label className="field-label">Full name <span className="req">*</span></label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g. John Smith"
                autoComplete="name"
              />
            </div>

            <div className="field">
              <label className="field-label">Email <span className="req">*</span></label>
              <input
                type="email"
                name="email"
                required
                placeholder="e.g. john@company.co.ke"
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label className="field-label">Phone</label>
              <input
                type="tel"
                name="phone"
                placeholder="e.g. +254 712 345 678"
                autoComplete="tel"
              />
            </div>

            <div className="field">
              <label className="field-label">Material grade</label>
              <select name="grade">
                <option value="" disabled>
                  Select grade or describe application
                </option>
                {[
                  'Grade 304',
                  'Grade 316',
                  'Grade 309 / 309S',
                  'Grade 205 / 201A',
                  'Grade 430',
                  'EN8',
                  'EN9',
                  'EN19',
                  'EN24',
                  'Wear Resistance Plates',
                  'Overlay Plates',
                  'AISI 1018',
                  'Structural Steel (ASTM A36)',
                  'Aluminium 6063',
                  'Aluminium 1050',
                  'Aluminium 7075',
                  'PA6 Nylon',
                  'POM C',
                  'PTFE',
                  'Copper',
                  'Bronze LG2',
                  'Phosphor Bronze PB1',
                  'Brass',
                ].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label">Quantity / size</label>
              <input
                type="text"
                name="quantity"
                placeholder="e.g. 5 tonnes, 25mm plate, 100 rods"
                autoComplete="off"
              />
            </div>

            <div className="field">
              <label className="field-label">Application / industry</label>
              <input
                type="text"
                name="application"
                placeholder="e.g. Dump truck bottoms, architectural paneling, food processing equipment"
                autoComplete="off"
              />
            </div>

            {error && (
              <div className="form-alert">
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-signal">
              Send specification
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </form>
        </div>

        <div className="form-aside">
          {support ?? aside?.map((row, i) => (
            <div key={i} className="form-aside-card">
              <h3>{row.label}</h3>
              <p>{row.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
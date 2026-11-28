import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { site, mailtoHref } from '../data/site'
import { allGrades } from '../data/products'

const GRADE_OPTIONS = Array.from(new Set(allGrades.map((entry) => entry.grade)))

export function FormShell({
  aside,
  support,
}: {
  aside?: { label: string; value: ReactNode }[]
  support?: ReactNode
}) {
  const [notice, setNotice] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const get = (key: string) => String(formData.get(key) ?? '').trim()
    const name = get('name')
    const email = get('email')
    const phone = get('phone')
    const grade = get('grade')
    const quantity = get('quantity')
    const application = get('application')

    const lines = [
      `Full name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || '—'}`,
      `Material grade: ${grade || '—'}`,
      `Quantity / size: ${quantity || '—'}`,
      `Application / industry: ${application || '—'}`,
      '',
      'This enquiry was prepared on the Kens Metal Industries redesign concept website. The website did not send it to a server.',
    ]

    window.location.href = mailtoHref(
      site.contacts.salesEmail,
      `Material quotation request — ${name}`,
      lines.join('\n'),
    )

    setNotice(
      'Your email application should open with the enquiry ready to send. If it did not, email ' +
        site.contacts.salesEmail +
        ' or call ' +
        site.contacts.salesMobile[0] +
        '. The website has not sent anything to a server.',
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
              <label className="field-label" htmlFor="quote-name">Full name <span className="req">*</span></label>
              <input
                id="quote-name"
                type="text"
                name="name"
                required
                placeholder="e.g. John Smith"
                autoComplete="name"
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="quote-email">Email <span className="req">*</span></label>
              <input
                id="quote-email"
                type="email"
                name="email"
                required
                placeholder="e.g. john@company.co.ke"
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="quote-phone">Phone</label>
              <input
                id="quote-phone"
                type="tel"
                name="phone"
                placeholder="e.g. +254 712 345 678"
                autoComplete="tel"
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="quote-grade">Material grade</label>
              <select id="quote-grade" name="grade">
                <option value="" disabled>
                  Select grade or describe application
                </option>
                {GRADE_OPTIONS.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="quote-quantity">Quantity / size</label>
              <input
                id="quote-quantity"
                type="text"
                name="quantity"
                placeholder="e.g. 5 tonnes, 25mm plate, 100 rods"
                autoComplete="off"
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="quote-application">Application / industry</label>
              <input
                id="quote-application"
                type="text"
                name="application"
                placeholder="e.g. Dump truck bottoms, architectural paneling, food processing equipment"
                autoComplete="off"
              />
            </div>

            <button type="submit" className="btn btn-signal">
              Send specification
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>

            {notice && (
              <p className="form-note" role="status">
                {notice}
              </p>
            )}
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

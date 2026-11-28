import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, ChevronDown, Mail, MapPin, Phone, X } from 'lucide-react'
import { products } from '../data/products'
import { services } from '../data/services'
import { site, telHref } from '../data/site'

type MobileNavProps = {
  open: boolean
  onClose: () => void
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const [section, setSection] = useState<'products' | 'services' | null>(null)
  const [openSub, setOpenSub] = useState<string | null>(null)
  const { pathname } = useLocation()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const handleClose = useCallback(() => {
    setSection(null)
    setOpenSub(null)
    onClose()
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // Wait for the visibility transition before moving focus into the drawer.
    const focusId = window.setTimeout(() => closeRef.current?.focus(), 0)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose()
      if (event.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null)
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const onPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement
      if (panelRef.current?.contains(target)) return
      // The toggle is handled by the header; closing here would fight its click.
      if (target.closest('.menu-toggle')) return
      handleClose()
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      window.clearTimeout(focusId)
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open, handleClose])

  useEffect(() => {
    if (open) return
    // Reset accordions after the menu closes so reopening always starts collapsed.
    const id = window.setTimeout(() => {
      setSection(null)
      setOpenSub(null)
    }, 0)
    return () => window.clearTimeout(id)
  }, [open])

  return (
    <div
      id="mobile-nav"
      className={`mobile-nav${open ? ' is-open' : ''}`}
      aria-hidden={!open}
      ref={panelRef}
    >
      <div className="mobile-nav-head">
        <Link to="/" className="brand" onClick={handleClose} aria-label="Kens Metal Industries — home">
          <img src={`${import.meta.env.BASE_URL}images/logo-light.png`} alt="Kens Metal Industries" width="444" height="227" />
        </Link>
        <button ref={closeRef} className="mobile-close" onClick={handleClose} aria-label="Close menu">
          <X size={24} aria-hidden="true" />
        </button>
      </div>

      <nav className="mobile-nav-body" aria-label="Mobile navigation">
        <div className="mobile-accordion">
          <button
            className={`mobile-accordion-trigger${section === 'products' ? ' is-open' : ''}`}
            aria-expanded={section === 'products'}
            aria-controls="mobile-products"
            onClick={() => setSection((current) => (current === 'products' ? null : 'products'))}
          >
            <span>Materials</span>
            <ChevronDown size={20} aria-hidden="true" />
          </button>
          <div id="mobile-products" className={`mobile-accordion-panel${section === 'products' ? ' is-open' : ''}`}>
            <div className="mobile-accordion-inner">
              <Link to="/products" className="mobile-sub-link mobile-sub-all" onClick={handleClose}>
                All materials <ArrowRight size={15} aria-hidden="true" />
              </Link>
              {products.map((product) => (
                <Link
                  key={product.slug}
                  to={`/products/${product.slug}`}
                  className="mobile-sub-link"
                  onClick={handleClose}
                >
                  <span className="mobile-sub-index">{product.index}</span>
                  {product.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mobile-accordion">
          <button
            className={`mobile-accordion-trigger${section === 'services' ? ' is-open' : ''}`}
            aria-expanded={section === 'services'}
            aria-controls="mobile-services"
            onClick={() => setSection((current) => (current === 'services' ? null : 'services'))}
          >
            <span>Services</span>
            <ChevronDown size={20} aria-hidden="true" />
          </button>
          <div id="mobile-services" className={`mobile-accordion-panel${section === 'services' ? ' is-open' : ''}`}>
            <div className="mobile-accordion-inner">
              <Link to="/services" className="mobile-sub-link mobile-sub-all" onClick={handleClose}>
                All services <ArrowRight size={15} aria-hidden="true" />
              </Link>
              {services.map((service) => (
                <div className="mobile-service-group" key={service.slug}>
                  <div className="mobile-service-head">
                    <Link
                      to={`/services/${service.slug}`}
                      className="mobile-sub-link"
                      onClick={handleClose}
                    >
                      <span className="mobile-sub-index">{service.index}</span>
                      {service.label}
                    </Link>
                    {service.subsections && (
                      <button
                        type="button"
                        className={`mobile-nested-toggle${openSub === service.slug ? ' is-open' : ''}`}
                        aria-expanded={openSub === service.slug}
                        aria-controls={`mobile-sub-${service.slug}`}
                        aria-label={`${openSub === service.slug ? 'Hide' : 'Show'} ${service.label} processes`}
                        onClick={() =>
                          setOpenSub((current) => (current === service.slug ? null : service.slug))
                        }
                      >
                        <ChevronDown size={18} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  {service.subsections && (
                    <div
                      id={`mobile-sub-${service.slug}`}
                      className={`mobile-nested${openSub === service.slug ? ' is-open' : ''}`}
                    >
                      {service.subsections.map((item) => (
                        <Link
                          key={item.slug}
                          to={`/services/${item.slug}`}
                          onClick={handleClose}
                        >
                          {item.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <Link to="/about" className="mobile-direct" onClick={handleClose}>
          About
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <Link to="/contact" className="mobile-direct" onClick={handleClose}>
          Contact
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>

        <Link
          to="/catalogue"
          className={`mobile-direct${pathname === '/catalogue' ? ' is-active' : ''}`}
          onClick={handleClose}
        >
          Catalogue
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>

        <Link to="/quote" className="btn btn-signal mobile-quote" onClick={handleClose}>
          Request a quote
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </nav>

      <div className="mobile-nav-foot">
        <a href={site.directions} target="_blank" rel="noreferrer">
          <MapPin size={16} aria-hidden="true" />
          Off Enterprise Road, Industrial Area, Nairobi
        </a>
        <a href={telHref(site.contacts.salesMobile[0])}>
          <Phone size={16} aria-hidden="true" />
          {site.contacts.salesMobile[0]}
        </a>
        <a href={`mailto:${site.contacts.salesEmail}`}>
          <Mail size={16} aria-hidden="true" />
          {site.contacts.salesEmail}
        </a>
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, ChevronDown, Mail, MapPin, Menu, Phone, ShieldCheck } from 'lucide-react'
import { products } from '../data/products'
import { services, getService } from '../data/services'
import { site, telHref } from '../data/site'
import { MobileNav } from './MobileNav'

type MenuKey = 'products' | 'services' | null

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState<MenuKey>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeTimer = useRef<number | null>(null)
  const productsTrigger = useRef<HTMLButtonElement>(null)
  const servicesTrigger = useRef<HTMLButtonElement>(null)
  const productsWrap = useRef<HTMLDivElement>(null)
  const servicesWrap = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    // Close overlays after a route change without setting state synchronously in the effect body.
    const id = window.setTimeout(() => {
      setMenu(null)
      setMobileOpen(false)
    }, 0)
    return () => window.clearTimeout(id)
  }, [pathname])

  useEffect(() => {
    if (!menu) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const trigger = menu === 'products' ? productsTrigger.current : servicesTrigger.current
        setMenu(null)
        trigger?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      const wrap = menu === 'products' ? productsWrap.current : servicesWrap.current
      if (wrap && !wrap.contains(event.target as Node)) setMenu(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [menu])

  const openMenu = (key: Exclude<MenuKey, null>) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    setMenu(key)
  }

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setMenu(null), 140)
  }

  const handleMenuBlur = (key: Exclude<MenuKey, null>, event: React.FocusEvent<HTMLDivElement>) => {
    const wrap = key === 'products' ? productsWrap.current : servicesWrap.current
    if (wrap && event.relatedTarget && !wrap.contains(event.relatedTarget as Node)) {
      setMenu((current) => (current === key ? null : current))
    }
  }

  return (
    <>
      <div className="utility-bar">
        <div className="container utility-inner">
          <span className="utility-location">
            <MapPin size={13} aria-hidden="true" />
            Off Enterprise Road, Industrial Area, Nairobi
          </span>
          <div className="utility-meta">
            <span className="utility-iso">
              <ShieldCheck size={13} aria-hidden="true" />
              {site.iso} certified
            </span>
            <a href={telHref(site.contacts.salesMobile[1])}>
              <Phone size={13} aria-hidden="true" />
              {site.contacts.salesMobile[1]}
            </a>
            <a className="utility-email" href={`mailto:${site.contacts.salesEmail}`}>
              <Mail size={13} aria-hidden="true" />
              {site.contacts.salesEmail}
            </a>
          </div>
        </div>
      </div>

      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container header-inner">
          <Link className="brand" to="/" aria-label="Kens Metal Industries — home">
            <img src={`${import.meta.env.BASE_URL}images/logo-light.png`} alt="Kens Metal Industries" width="444" height="227" />
          </Link>

          <nav className="desktop-nav" aria-label="Primary">
            <div
              className="nav-item"
              ref={productsWrap}
              onMouseEnter={() => openMenu('products')}
              onMouseLeave={scheduleClose}
              onBlur={(event) => handleMenuBlur('products', event)}
            >
              <button
                ref={productsTrigger}
                className={`nav-trigger${menu === 'products' ? ' is-open' : ''}${pathname.startsWith('/products') ? ' is-active' : ''}`}
                aria-expanded={menu === 'products'}
                aria-controls="products-menu"
                onClick={() => setMenu((current) => (current === 'products' ? null : 'products'))}
              >
                Materials
                <ChevronDown size={15} aria-hidden="true" />
              </button>

              <div
                id="products-menu"
                className={`mega-panel mega-products${menu === 'products' ? ' is-open' : ''}`}
                aria-hidden={menu !== 'products'}
              >
                <div className="mega-inner">
                  <div className="mega-intro">
                    <span className="mono-label">Material index / 09</span>
                    <h3>Nine families.<br />One specification desk.</h3>
                    <p>
                      Stainless, engineering steels, wear plate, copper alloys, aluminium and
                      engineering plastics — stocked in Nairobi.
                    </p>
                    <Link to="/products" className="mega-all">
                      View all materials <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="mega-content">
                    <span className="mega-content-label">Stocked families</span>
                    <div className="mega-grid">
                      {products.map((product) => (
                        <Link key={product.slug} to={`/products/${product.slug}`} className="mega-link">
                          <span className="mega-index">{product.index}</span>
                          <span className="mega-copy">
                            <strong>{product.name}</strong>
                            <em>{product.grades.length} grades</em>
                          </span>
                          <ArrowUpRight size={15} aria-hidden="true" className="mega-arrow" />
                        </Link>
                      ))}
                    </div>
                    <div className="mega-foot">
                      <p>
                        Know the grade? <Link to="/products">Search the index</Link> or send the
                        specification.
                      </p>
                      <Link to="/quote" className="mega-cta">
                        Request a quote <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="nav-item"
              ref={servicesWrap}
              onMouseEnter={() => openMenu('services')}
              onMouseLeave={scheduleClose}
              onBlur={(event) => handleMenuBlur('services', event)}
            >
              <button
                ref={servicesTrigger}
                className={`nav-trigger${menu === 'services' ? ' is-open' : ''}${pathname.startsWith('/services') ? ' is-active' : ''}`}
                aria-expanded={menu === 'services'}
                aria-controls="services-menu"
                onClick={() => setMenu((current) => (current === 'services' ? null : 'services'))}
              >
                Services
                <ChevronDown size={15} aria-hidden="true" />
              </button>

              <div
                id="services-menu"
                className={`mega-panel is-wide mega-services${menu === 'services' ? ' is-open' : ''}`}
                aria-hidden={menu !== 'services'}
              >
                <div className="mega-inner mega-inner--services">
                  <div className="mega-intro">
                    <span className="mono-label">Capability / 05</span>
                    <h3>In-house, from stock<br />to finished part.</h3>
                    <p>
                      Cutting, casting, forging, extrusion and spectrometer analysis at the
                      same Nairobi facility as the materials.
                    </p>
                    <Link to="/services" className="mega-all">
                      Explore all services <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="mega-content mega-content--services">
                    <span className="mega-content-label">Service directory</span>
                    <div className="mega-service-groups">
                      {[getService('cutting'), getService('casting')].map((group) =>
                        group ? (
                          <div className="mega-group" key={group.slug}>
                            <Link to={`/services/${group.slug}`} className="mega-group-title">
                              <span className="mega-index">{group.index}</span>
                              <strong>{group.label}</strong>
                              <ArrowUpRight size={14} aria-hidden="true" />
                            </Link>
                            <div className="mega-group-links">
                              {group.subsections?.map((item) => (
                                <Link key={item.slug} to={`/services/${item.slug}`}>
                                  {item.title}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ) : null,
                      )}
                      <div className="mega-group mega-group--single">
                        <span className="mega-group-title is-static">
                          <span className="mega-index">03–05</span>
                          <strong>Other services</strong>
                        </span>
                        <div className="mega-group-links">
                          {services.slice(2).map((service) => (
                            <Link key={service.slug} to={`/services/${service.slug}`}>
                              {service.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="mega-foot">
                      <p>Need a process quote? Send the service details to the desk.</p>
                      <Link to="/service-request" className="mega-cta">
                        Request a service <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Link className={`nav-link${pathname === '/catalogue' ? ' is-active' : ''}`} to="/catalogue">
              Catalogue
            </Link>
            <Link className={`nav-link${pathname === '/about' ? ' is-active' : ''}`} to="/about">
              About
            </Link>
            <Link className={`nav-link${pathname === '/contact' ? ' is-active' : ''}`} to="/contact">
              Contact
            </Link>
          </nav>

          <div className="header-actions">
            <Link to="/quote" className="btn btn-signal header-quote">
              Request a quote
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <button
              className="menu-toggle"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  )
}

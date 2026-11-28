import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { products } from '../data/products'
import { services } from '../data/services'
import { site, telHref } from '../data/site'

const year = new Date().getFullYear()

// Facebook logo SVG - consistent with footer design
const FacebookLogo = (
  <svg
    aria-hidden="true"
    focusable="false"
    width={16}
    height={16}
    viewBox="0 0 24 24"
    role="img"
  >
    <title>Kens Metal Industries on Facebook</title>
    <path
      fill="#1877F2"
      d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
    />
  </svg>
);

// Twitter/X logo SVG - consistent with footer design
const TwitterLogo = (
  <svg
    aria-hidden="true"
    focusable="false"
    width={16}
    height={16}
    viewBox="0 0 24 24"
    role="img"
  >
    <title>Kens Metal on X / Twitter</title>
    <path
      fill="#1DA1F2"
      d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"
    />
  </svg>
);

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <Link to="/" aria-label="Kens Metal Industries — home">
            <img src={`${import.meta.env.BASE_URL}images/logo-light.png`} alt="Kens Metal Industries" width="444" height="227" />
          </Link>
          <p>
            Special steels, stainless, copper alloys, aluminium and engineering plastics —
            stocked, cut and analysed in Nairobi for East African industry.
          </p>
          <span className="footer-est">Established {site.established} · {site.iso}</span>

          <div className="footer-contact">
            <a href={site.directions} target="_blank" rel="noreferrer">
              <MapPin size={15} aria-hidden="true" />
              <span>
                Off Enterprise Road, Industrial Area
                <br />
                Nairobi, Kenya
              </span>
            </a>
            <a href={telHref(site.contacts.salesMobile[0])}>
              <Phone size={15} aria-hidden="true" />
              {site.contacts.salesMobile[0]}
            </a>
            <a href={`mailto:${site.contacts.salesEmail}`}>
              <Mail size={15} aria-hidden="true" />
              {site.contacts.salesEmail}
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h2>Materials</h2>
          <ul>
            {products.slice(0, 7).map((product) => (
              <li key={product.slug}>
                <Link to={`/products/${product.slug}`}>{product.name}</Link>
              </li>
            ))}
            <li>
              <Link to="/products">All 09 material families</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h2>Services</h2>
          <ul>
            {services.map((service) => (
              <li key={service.slug}>
                <Link to={`/services#${service.slug}`}>{service.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h2>Company</h2>
          <ul>
            <li>
              <Link to="/about">About Kens Metal</Link>
            </li>
            <li>
              <Link to="/about#quality">Quality & certification</Link>
            </li>
            <li>
              <Link to="/contact">Contact the sales desk</Link>
            </li>
            <li>
              <Link to="/quote">Request a quotation</Link>
            </li>
            <li>
              <Link to="/quote-builder">Smart quote builder</Link>
            </li>
            <li>
              <Link to="/weight-calculator">Weight calculator</Link>
            </li>
            <li>
              <Link to="/catalogue">Product catalogues</Link>
            </li>
            <li>
              <a href={site.officialSite} target="_blank" rel="noreferrer">
                Official website
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container">
        <p className="footer-disclaimer">
          <strong>Independent redesign concept.</strong> This website is not affiliated with,
          commissioned by, endorsed by or authorised by Kens Metal Industries Ltd. Product,
          grade and company information is reproduced from the official Kens Metal website for
          demonstration purposes and should be confirmed directly with the company before use.
          Imagery includes free-licence photography used as stand-in material.
        </p>
      </div>

      <div className="container footer-bottom">
        <div className="footer-legal">
          <span>© {year} Concept study</span>
          <Link to="/contact">Contact</Link>
          <Link to="/quote">Request a quote</Link>
          <a href={site.officialSite} target="_blank" rel="noreferrer">
            kensmetal.co.ke <ArrowUpRight size={11} aria-hidden="true" />
          </a>
        </div>
        <div className="footer-social">
          <a
            href={site.social.facebook}
            target="_blank"
            rel="noreferrer"
            aria-label="Kens Metal Industries on Facebook (official page)"
          >
            {FacebookLogo}
          </a>
          <a
            href={site.social.twitter}
            target="_blank"
            rel="noreferrer"
            aria-label="Kens Metal on X / Twitter (official account)"
          >
            {TwitterLogo}
          </a>
        </div>
      </div>
    </footer>
  )
}

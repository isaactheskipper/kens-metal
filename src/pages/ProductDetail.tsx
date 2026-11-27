import { useParams, Link } from 'react-router-dom'
import { ArrowUpRight, Phone } from 'lucide-react'
import { SEO } from '../components/SEO'
import { Picture } from '../components/Picture'
import NotFound from './NotFound'
import { getProduct, gradeId, products } from '../data/products'
import { site, telHref } from '../data/site'

export default function ProductDetail() {
  const { slug } = useParams()
  const product = slug ? getProduct(slug) : undefined

  if (!product) return <NotFound />

  const others = products.filter((item) => item.slug !== product.slug).slice(0, 6)

  return (
    <>
      <SEO
        title={`${product.name} — Kens Metal Industries`}
        description={`${product.name} at Kens Metal Industries Nairobi. ${product.intro} ${product.grades.length} stocked grades with verified specifications and available forms.`}
        path={`/products/${product.slug}`}
        image={`/images/${product.image}-1200.webp`}
      />

      <section className="pd-hero">
        <div className="pd-hero-copy">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/products">Materials</Link>
            <span aria-hidden="true">/</span>
            <span>{product.name}</span>
          </nav>
          <span className="mono-label">Material {product.index} / 09</span>
          <h1>{product.name}</h1>
          <p className="lead">{product.intro}</p>
          <div className="pd-hero-actions">
            <Link to="/quote" className="btn btn-signal">
              Request a quote
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <a href={telHref(site.contacts.salesMobile[0])} className="btn btn-outline">
              <Phone size={16} aria-hidden="true" />
              Call the desk
            </a>
          </div>
        </div>
        <div className="pd-hero-media">
          <Picture
            name={product.image}
            alt={`${product.name} stocked at Kens Metal Industries`}
            sizes="(max-width: 980px) 100vw, 48vw"
            width={1200}
            height={900}
            priority
          />
          <span className="pd-media-tag">{product.grades.length} stocked grades</span>
        </div>
      </section>

      <section className="section">
        <div className="container pd-body">
          <div>
            <div className="pd-intro">
              <span className="mono-label">Overview</span>
              <h2 style={{ margin: '16px 0 20px' }}>About {product.name}</h2>
              {product.description.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>

            <div className="pd-section-title">
              <h2>Stocked grades</h2>
              <span>{product.grades.length} grades</span>
            </div>

            {product.grades.map((grade) => (
              <article className="grade-block" id={`grade-${gradeId(grade.name)}`} key={grade.name}>
                <div className="grade-block-head">
                  <h3>{grade.name}</h3>
                  <span>{grade.standard ?? '—'}</span>
                </div>
                <p className="grade-summary">{grade.summary}</p>
                <div className="grade-detail-grid">
                  <div>
                    <h4>Applications</h4>
                    <div className="tag-list">
                      {(grade.applications ?? []).map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4>Available forms</h4>
                    <div className="tag-list">
                      {(grade.forms ?? []).map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  </div>
                </div>
                {grade.specs && grade.specs.length > 0 && (
                  <table className="spec-table" style={{ marginTop: 20 }}>
                    <tbody>
                      {grade.specs.map((spec) => (
                        <tr key={spec.label}>
                          <th scope="row">{spec.label}</th>
                          <td>{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </article>
            ))}
          </div>

          <aside className="pd-aside">
            <div className="pd-aside-card">
              <h3>Weight calculator</h3>
              <p>Estimate theoretical weight for round, square, flat, hollow and hexagon sections.</p>
              <Link to="/weight-calculator" className="pd-quote-btn btn btn-outline btn-block">
                Open calculator
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="pd-aside-card">
              <h3>Enquiry</h3>
              <p>
                Confirm grade availability, form and cutting requirements with the sales desk.
              </p>
              <Link to="/quote" className="btn btn-signal btn-block pd-quote-btn">
                Request a quote
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="pd-aside-card">
              <h3>Typical applications</h3>
              <div className="tag-list">
                {product.applications.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>

            <div className="pd-aside-card">
              <h3>Available forms</h3>
              <p>{product.forms ?? 'Contact the sales desk for available forms.'}</p>
            </div>

            {product.note && <p className="pd-note">{product.note}</p>}

            <div className="pd-aside-card">
              <h3>Other materials</h3>
              <div className="pd-aside-list">
                {others.map((item) => (
                  <Link key={item.slug} to={`/products/${item.slug}`}>
                    {item.name}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}

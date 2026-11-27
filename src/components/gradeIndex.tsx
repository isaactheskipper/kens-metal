import { Link } from 'react-router-dom'
import { products, gradeId } from '../data/products'


export function gradeIndex({ products: incomingProducts }: { products?: typeof products } = {}) {
  const prods = incomingProducts ?? products

  return (
    <div className="grade-index">
      <div className="grade-index-head">
        <h2>Grade index / {prods.reduce((total, product) => total + product.grades.length, 0)} stocked grades</h2>
        <span>
          {prods.reduce((total, product) => total + product.grades.length, 0)} grades indexed ·
          <Link to="/quote" className="link-arrow">
            Request a quote
          </Link>
        </span>
      </div>

      {prods.map((product) => (
        <section key={product.slug} className="grade-row">
          <h3>{product.name}</h3>
          <span>{product.index}</span>
          {product.grades.map((grade) => (
            <div key={grade.name} className="grade-row-detail">
              <Link
                to={`/products/${product.slug}#grade-${gradeId(grade.name)}`}
                className={`grade-link${grade.name === 'Grade 304' ? ' is-active' : ''}`}
              >
                <strong>{grade.name}</strong>
                <span className="grade-standard">{grade.standard ?? '-'}</span>
              </Link>
              <em className="grade-meta">{grade.summary}</em>
              <span className="grade-meta">
                {grade.applications ? (
                  <span>{grade.applications.join(', ')}</span>
                ) : (
                  '—'
                )}
              </span>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}

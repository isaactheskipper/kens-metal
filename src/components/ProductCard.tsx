import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { ProductCategory } from '../data/products'
import { Picture } from './Picture'

export function ProductCard({ product }: { product: ProductCategory }) {
  return (
    <Link to={`/products/${product.slug}`} className="product-card">
      <div className="product-card-media">
        <span className="product-card-index">{product.index}</span>
        <Picture
          name={product.image}
          alt={`${product.name} stock at Kens Metal Industries`}
          sizes="(max-width: 620px) 92vw, (max-width: 1100px) 46vw, 30vw"
          width={1200}
          height={900}
        />
      </div>
      <div className="product-card-body">
        <div className="product-card-meta">
          <span>{product.grades.length} grades</span>
          <span>Material / {product.index}</span>
        </div>
        <h3>{product.name}</h3>
        <p>{product.intro}</p>
        <div className="product-card-foot">
          <span>View grades &amp; forms</span>
          <ArrowUpRight size={17} aria-hidden="true" className="product-card-arrow" />
        </div>
      </div>
    </Link>
  )
}

export function ProductGrid({ products, limit }: { products: ProductCategory[]; limit?: number }) {
  const items = limit ? products.slice(0, limit) : products
  return (
    <section className="section">
      <div className="product-grid">
        {items.map((product) => <ProductCard key={product.slug} product={product} />)}
      </div>
    </section>
  )
}

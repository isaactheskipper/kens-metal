import { Link } from 'react-router-dom'
import { SEO } from '../components/SEO'

export default function NotFoundPage() {
  return (
    <section className="notfound">
      <SEO
        title='Page not found'
        description='The requested page was not found on this Kens Metal Industries redesign concept website.'
        path='/not-found'
        noIndex
      />
      <div className="notfound-inner">
        <div className="notfound-code">404</div>
        <div className="notfound-body">
          <h1>Not found</h1>
          <p>
            The page you are looking for does not exist on this concept website. The URL may
            have changed or been entered incorrectly.
          </p>
          <p>
            <Link to="/">Return to home</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

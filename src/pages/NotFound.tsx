import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="notfound">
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

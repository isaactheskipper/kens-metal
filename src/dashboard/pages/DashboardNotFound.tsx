import { Link } from 'react-router-dom'

export default function DashboardNotFound() {
  return (
    <div className="db-content">
      <div className="db-card">
        <div className="db-state">
          <strong>Page not found</strong>
          <p>This dashboard page does not exist.</p>
          <Link className="db-btn" to="/dashboard">Return to overview</Link>
        </div>
      </div>
    </div>
  )
}

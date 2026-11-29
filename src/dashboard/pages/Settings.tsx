import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.tsx'
import { backendMode, isDevMode } from '../config.ts'
import { clearDevData } from '../devStore.ts'

export default function Settings() {
  const { email, signOut } = useAuth()
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const logout = async () => {
    await signOut()
    navigate('/dashboard/login', { replace: true })
  }

  return (
    <div className="db-content">
      <header className="db-page-head">
        <div>
          <span className="mono-label">Dashboard / settings</span>
          <h1>Settings</h1>
          <p>Account information and local data controls.</p>
        </div>
      </header>

      {message && <div className="db-notice" role="status">{message}</div>}
      {error && <div className="db-error" role="alert">{error}</div>}

      <div className="db-grid db-detail-grid">
        <section className="db-card">
          <div className="db-card-head"><h2>Account</h2></div>
          <dl>
            <div className="db-def"><dt>Signed in as</dt><dd>{email || 'Staff'}</dd></div>
            <div className="db-def"><dt>Backend mode</dt><dd>{backendMode}</dd></div>
          </dl>
          <button type="button" className="db-btn" onClick={logout} style={{ marginTop: 16 }}>Log out</button>
        </section>

        <section className="db-card">
          <div className="db-card-head"><h2>Access information</h2></div>
          <p className="db-note">
            Staff accounts are provisioned by an administrator in Supabase Auth and must be listed
            in the <code>app_staff</code> allowlist before they can read enquiries. There is no public
            registration page. See DASHBOARD_SETUP.md for the first administrator setup.
          </p>
        </section>

        {isDevMode && (
          <section className="db-card db-card-wide">
            <div className="db-card-head"><h2>Development data</h2></div>
            <p className="db-note">
              Development mode stores enquiries, files, notes and follow-ups only in this browser.
              It is not secure and must never contain real customer information.
            </p>
            <button type="button" className="db-btn" onClick={() => {
              const confirmed = window.confirm('Delete all local development enquiry data?')
              if (!confirmed) return
              try {
                clearDevData()
                setMessage('Local development data cleared.')
                setError(null)
              } catch (caught) {
                setError(caught instanceof Error ? caught.message : 'Could not clear local data.')
              }
            }}>Clear local development data</button>
          </section>
        )}
      </div>
    </div>
  )
}

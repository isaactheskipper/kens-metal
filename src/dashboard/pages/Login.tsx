import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'
import { useAuth } from '../auth.tsx'
import { isDevMode } from '../config.ts'

export default function Login() {
  const { status, message, signIn, mode } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  if (status === 'loading') return <div className="db-login-wrap"><div className="db-login">Checking your session…</div></div>
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />
  if (mode === 'unconfigured') {
    return (
      <div className="db-login-wrap">
        <div className="db-login">
          <LockKeyhole size={28} aria-hidden="true" />
          <h1>Staff sign in</h1>
          <div className="db-error" role="alert">
            {message ?? 'The enquiry system is not configured for this deployment.'}
          </div>
        </div>
      </div>
    )
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await signIn(email, password)
      navigate('/dashboard', { replace: true })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="db-login-wrap">
      <form className="db-login" onSubmit={submit}>
        <img src={`${import.meta.env.BASE_URL}images/logo-light.png`} alt="" width="52" height="52" />
        <h1>Staff sign in</h1>
        <p>Private access to Kens Metal quotation requests and customer enquiries.</p>
        {isDevMode && (
          <div className="db-notice">Development mode: any email and password will open the local dashboard. Never enter real customer data.</div>
        )}
        {error && <div className="db-error" role="alert">{error}</div>}
        <label className="db-field">
          <span>Email address</span>
          <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label className="db-field">
          <span>Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <button type="submit" className="db-btn db-btn-primary" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

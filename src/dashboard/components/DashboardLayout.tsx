import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  CalendarClock, Inbox, LayoutDashboard, LogOut, Menu, Settings, ShieldAlert, X,
} from 'lucide-react'
import { useAuth } from '../auth.tsx'
import { isDevMode } from '../config.ts'

const navigation = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/enquiries', label: 'Enquiries', icon: Inbox, end: false },
  { to: '/dashboard/follow-ups', label: 'Follow-ups', icon: CalendarClock, end: false },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings, end: false },
]

export function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { email, signOut } = useAuth()
  const navigate = useNavigate()

  const logout = async () => {
    await signOut()
    navigate('/dashboard/login', { replace: true })
  }

  return (
    <div className="db-app">
      {isDevMode && (
        <div className="db-dev-banner" role="note">
          Development mode — data is stored only in this browser and is not secure. Never use real customer details.
        </div>
      )}
      <div className="db-topbar">
        <button type="button" className="db-menu-btn" aria-label="Open dashboard menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
          <Menu size={20} aria-hidden="true" />
        </button>
        <strong>Kens Metal · Dashboard</strong>
        <span aria-hidden="true" />
      </div>

      <aside className={`db-sidebar${menuOpen ? ' is-open' : ''}`} aria-label="Dashboard navigation">
        <div className="db-brand">
          <img src={`${import.meta.env.BASE_URL}images/logo-light.png`} alt="" />
          <div>
            <strong>Kens Metal Industries</strong>
            <span>Enquiry desk</span>
          </div>
          <button type="button" className="db-menu-btn db-sidebar-close" aria-label="Close dashboard menu" onClick={() => setMenuOpen(false)}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <nav className="db-nav">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'is-active' : undefined} onClick={() => setMenuOpen(false)}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="db-sidebar-foot">
          <div className="db-user">
            <span className="db-avatar" aria-hidden="true">{(email || '?').slice(0, 1).toUpperCase()}</span>
            <span className="db-user-email" title={email}>{email || 'Staff'}</span>
          </div>
          <button type="button" className="db-logout" onClick={logout}>
            <LogOut size={16} aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>

      <main className="db-main">
        <Outlet />
      </main>
    </div>
  )
}

export function DashboardUnavailable() {
  return (
    <div className="db-login-wrap">
      <div className="db-login">
        <ShieldAlert size={28} aria-hidden="true" />
        <h1>Dashboard unavailable</h1>
        <p>Supabase credentials are not configured for this deployment. Staff access is disabled until the backend is set up. See the setup guide in the repository.</p>
      </div>
    </div>
  )
}

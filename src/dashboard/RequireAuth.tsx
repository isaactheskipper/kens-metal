import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './auth.tsx'
import { DashboardUnavailable } from './components/DashboardLayout.tsx'
import { LoadingState } from './components/States.tsx'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, mode } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <div className="db-login-wrap"><div className="db-login"><LoadingState label="Checking your session…" /></div></div>
  }
  if (mode === 'unconfigured') return <DashboardUnavailable />
  if (status !== 'authenticated') {
    return <Navigate to="/dashboard/login" replace state={{ from: location.pathname }} />
  }
  return <>{children}</>
}

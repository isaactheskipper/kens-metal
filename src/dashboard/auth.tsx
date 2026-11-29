import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { backendMode, type BackendMode } from './config.ts'
import { getSupabase } from './supabase.ts'

type Status = 'loading' | 'authenticated' | 'unauthenticated' | 'error'

type AuthValue = {
  mode: BackendMode
  status: Status
  user: User | null
  email: string
  message: string | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const DEV_SESSION_KEY = 'kens-metal-dev-session'
const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')
  const [user, setUser] = useState<User | null>(null)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function initialise() {
      if (backendMode === 'unconfigured') {
        setMessage('Supabase is not configured for this deployment. See DASHBOARD_SETUP.md.')
        setStatus('error')
        return
      }
      if (backendMode === 'dev') {
        const stored = sessionStorage.getItem(DEV_SESSION_KEY)
        if (stored) {
          setEmail(stored)
          setStatus('authenticated')
        } else {
          setStatus('unauthenticated')
        }
        return
      }
      const supabase = getSupabase()
      if (!supabase) {
        setMessage('Supabase client could not be created.')
        setStatus('error')
        return
      }
      const { data, error } = await supabase.auth.getSession()
      if (!active) return
      if (error) {
        setMessage(error.message)
        setStatus('error')
        return
      }
      const sessionUser = data.session?.user ?? null
      setUser(sessionUser)
      setEmail(sessionUser?.email ?? '')
      setStatus(sessionUser ? 'authenticated' : 'unauthenticated')
    }

    void initialise()

    const supabase = backendMode === 'supabase' ? getSupabase() : null
    const subscription = supabase?.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const next = session?.user ?? null
      setUser(next)
      setEmail(next?.email ?? '')
      setStatus(next ? 'authenticated' : 'unauthenticated')
    }).data.subscription

    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (loginEmail: string, password: string) => {
    if (!loginEmail.trim() || !password) throw new Error('Enter your email and password.')
    if (backendMode === 'dev') {
      sessionStorage.setItem(DEV_SESSION_KEY, loginEmail.trim())
      setEmail(loginEmail.trim())
      setStatus('authenticated')
      return
    }
    const supabase = getSupabase()
    if (!supabase) throw new Error('Supabase is not configured.')
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(), password,
    })
    if (error) throw new Error(error.message)
    setUser(data.user)
    setEmail(data.user?.email ?? '')
    setStatus('authenticated')
  }, [])

  const signOut = useCallback(async () => {
    if (backendMode === 'dev') sessionStorage.removeItem(DEV_SESSION_KEY)
    else await getSupabase()?.auth.signOut()
    setUser(null)
    setEmail('')
    setStatus('unauthenticated')
  }, [])

  const value = useMemo<AuthValue>(() => ({
    mode: backendMode,
    status,
    user,
    email,
    message,
    signIn,
    signOut,
  }), [status, user, email, message, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider.')
  return value
}

export type BackendMode = 'supabase' | 'dev' | 'unconfigured'

export const backendMode: BackendMode = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ? 'supabase'
  : import.meta.env.VITE_DEV_DASHBOARD === 'true'
    ? 'dev'
    : 'unconfigured'

export const isDevMode = backendMode === 'dev'
export const isSupabaseMode = backendMode === 'supabase'

export const supabaseConfig = backendMode === 'supabase'
  ? {
      url: import.meta.env.VITE_SUPABASE_URL!,
      anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY!,
    }
  : null

export const STORAGE_BUCKET = 'enquiry-files'

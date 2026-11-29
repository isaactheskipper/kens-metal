import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { supabaseConfig } from './config.ts'

let client: SupabaseClient | null = null

/** Returns null when credentials are not configured; never uses a service-role key. */
export function getSupabase() {
  if (!supabaseConfig) return null
  if (!client) {
    client = createClient(supabaseConfig.url, supabaseConfig.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  }
  return client
}

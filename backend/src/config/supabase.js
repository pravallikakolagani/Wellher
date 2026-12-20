import { createClient } from '@supabase/supabase-js'
import { env, isSupabaseConfigured } from './env.js'

// Server-side Supabase client (uses service role key — NEVER import this in frontend)
export const supabaseAdmin = isSupabaseConfigured()
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null

// Public-key client for verifying user JWT tokens when anon key is provided
export const supabaseAuth =
  env.supabaseUrl && (env.supabaseAnonKey || env.supabaseServiceRoleKey)
    ? createClient(env.supabaseUrl, env.supabaseAnonKey || env.supabaseServiceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null

export function requireSupabase() {
  if (!supabaseAdmin) {
    const error = new Error(
      'Supabase is not configured yet. Copy backend/.env.example to backend/.env and add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
    )
    error.statusCode = 503
    throw error
  }
  return supabaseAdmin
}

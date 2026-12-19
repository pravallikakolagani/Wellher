import { supabaseAuth } from '../config/supabase.js'
import { AppError } from './errorHandler.js'

// Validates a Supabase access token passed as: Authorization: Bearer <token>
export async function requireAuth(req, _res, next) {
  try {
    if (!supabaseAuth) {
      throw new AppError(
        'Supabase auth is not configured yet. Add SUPABASE_URL and keys to backend/.env.',
        503,
      )
    }

    const header = req.headers.authorization || ''
    if (!header.startsWith('Bearer ')) {
      throw new AppError('Missing Authorization Bearer token', 401)
    }

    const token = header.slice('Bearer '.length).trim()
    if (!token) {
      throw new AppError('Empty Authorization Bearer token', 401)
    }

    const { data, error } = await supabaseAuth.auth.getUser(token)
    if (error || !data?.user) {
      throw new AppError('Invalid or expired session token', 401)
    }

    req.user = data.user
    next()
  } catch (err) {
    next(err)
  }
}

// Shared API helper for all WellHer modules.
// Backend base URL is configured via VITE_API_BASE_URL in frontend/.env

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:5000/api'

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export async function apiRequest(path, options = {}) {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
  const isFormData = options.body instanceof FormData

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    const message =
      (typeof data === 'object' && data?.error) ||
      (typeof data === 'object' && data?.message) ||
      `Request failed (${response.status})`
    throw new ApiError(message, response.status, data)
  }

  return data
}

export function getApiBaseUrl() {
  return API_BASE_URL
}

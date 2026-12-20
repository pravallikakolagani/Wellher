export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message)
    this.name = 'AppError'
    this.statusCode = statusCode
    this.details = details
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || err.status || 500
  const message = statusCode >= 500 && !err.statusCode ? 'Internal server error' : err.message

  if (statusCode >= 500) {
    console.error('[WellHer API Error]', err)
  }

  res.status(statusCode).json({
    error: message,
    ...(err.details ? { details: err.details } : {}),
  })
}

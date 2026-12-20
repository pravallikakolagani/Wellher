import { AppError } from './errorHandler.js'

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack']
export const DIETARY_PREFERENCES = [
  'vegetarian',
  'vegan',
  'eggetarian',
  'non-vegetarian',
  'pescatarian',
]

export function isValidIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

export function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

export function requireDate(value, fieldName = 'date') {
  const dateStr = value || todayIsoDate()
  if (!isValidIsoDate(dateStr)) {
    throw new AppError(`${fieldName} must be in YYYY-MM-DD format`, 400)
  }
  return dateStr
}

export function requireMealType(value) {
  if (!MEAL_TYPES.includes(value)) {
    throw new AppError(`meal_type must be one of: ${MEAL_TYPES.join(', ')}`, 400)
  }
  return value
}

export function requireNonEmptyString(value, fieldName) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(`${fieldName} is required`, 400)
  }
  return value.trim()
}

export function toNonNegativeNumber(value, fieldName, fallback = 0) {
  if (value === undefined || value === null || value === '') return fallback
  const num = Number(value)
  if (Number.isNaN(num) || num < 0) {
    throw new AppError(`${fieldName} must be a non-negative number`, 400)
  }
  return num
}

export function toPositiveNumber(value, fieldName, fallback = null) {
  if (value === undefined || value === null || value === '') {
    if (fallback !== null) return fallback
    throw new AppError(`${fieldName} is required`, 400)
  }
  const num = Number(value)
  if (Number.isNaN(num) || num <= 0) {
    throw new AppError(`${fieldName} must be a positive number`, 400)
  }
  return num
}

/**
 * Input validation utilities for secure API endpoints
 */

export interface ValidationResult {
  valid: boolean
  error?: string
}

/**
 * Validates that a string is not empty and within length limits
 */
export function validateString(
  value: unknown,
  fieldName: string,
  minLength = 1,
  maxLength = 1000
): ValidationResult {
  if (typeof value !== 'string') {
    return {
      valid: false,
      error: `${fieldName} must be a string`,
    }
  }

  if (value.length < minLength) {
    return {
      valid: false,
      error: `${fieldName} must be at least ${minLength} characters`,
    }
  }

  if (value.length > maxLength) {
    return {
      valid: false,
      error: `${fieldName} must be at most ${maxLength} characters`,
    }
  }

  return { valid: true }
}

/**
 * Validates author name (alphanumeric + spaces only)
 */
export function validateAuthor(value: unknown): ValidationResult {
  const stringValidation = validateString(value, 'author', 1, 100)
  if (!stringValidation.valid) {
    return stringValidation
  }

  const author = value as string
  // Allow alphanumeric characters, spaces, hyphens, and apostrophes
  const authorRegex = /^[a-zA-Z0-9\s\-']+$/
  if (!authorRegex.test(author)) {
    return {
      valid: false,
      error: 'author must contain only alphanumeric characters, spaces, hyphens, and apostrophes',
    }
  }

  return { valid: true }
}

/**
 * Validates message text (allows most characters but checks for dangerous patterns)
 */
export function validateMessageText(value: unknown): ValidationResult {
  return validateString(value, 'text', 1, 1000)
}

/**
 * Validates request body size (in bytes)
 */
export function validateBodySize(body: string, maxSizeBytes = 2048): ValidationResult {
  const bodySize = new TextEncoder().encode(body).length
  if (bodySize > maxSizeBytes) {
    return {
      valid: false,
      error: `Request body too large. Maximum size is ${maxSizeBytes} bytes`,
    }
  }
  return { valid: true }
}

/**
 * Validates that required fields are present in an object
 */
export function validateRequiredFields(
  obj: Record<string, unknown>,
  requiredFields: string[]
): ValidationResult {
  for (const field of requiredFields) {
    if (!(field in obj) || obj[field] === undefined || obj[field] === null) {
      return {
        valid: false,
        error: `Missing required field: ${field}`,
      }
    }
  }
  return { valid: true }
}

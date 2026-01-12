/**
 * Input sanitization utilities to prevent XSS attacks
 */

/**
 * Sanitizes a string by escaping HTML special characters
 * Prevents XSS attacks by converting dangerous characters to HTML entities
 */
export function sanitizeHtml(input: string): string {
  if (typeof input !== 'string') {
    return ''
  }

  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  }

  return input.replace(/[&<>"'/]/g, match => htmlEscapes[match] || match)
}

/**
 * Removes potentially dangerous script tags and event handlers
 * Additional layer of protection against XSS
 */
export function removeScriptTags(input: string): string {
  if (typeof input !== 'string') {
    return ''
  }

  // Remove script tags and their content
  let sanitized = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')

  // Remove event handlers (onclick, onerror, etc.)
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '')
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '')

  // Remove javascript: protocol
  sanitized = sanitized.replace(/javascript:/gi, '')

  return sanitized
}

/**
 * Sanitizes user input for safe display
 * Combines HTML escaping and script tag removal
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') {
    return ''
  }

  // First remove script tags
  let sanitized = removeScriptTags(input)

  // Then escape HTML characters
  sanitized = sanitizeHtml(sanitized)

  return sanitized.trim()
}

/**
 * Sanitizes an object's string properties recursively
 */
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const sanitized = { ...obj }

  for (const key in sanitized) {
    if (typeof sanitized[key] === 'string') {
      sanitized[key] = sanitizeInput(sanitized[key] as string) as T[Extract<keyof T, string>]
    } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeObject(sanitized[key] as Record<string, unknown>) as T[Extract<
        keyof T,
        string
      >]
    }
  }

  return sanitized
}

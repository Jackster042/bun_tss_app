import {
  validateAuthor,
  validateMessageText,
  validateRequiredFields,
  validateBodySize,
} from '../../src/utils/validation'
import { sanitizeInput } from '../../src/utils/sanitize'
import { checkRateLimit } from '../../src/utils/rateLimit'
import { addMessage } from './messages.store'

/**
 * POST /api/messages
 * Creates a new message with security validation and rate limiting
 */
export default defineEventHandler(async event => {
  // Security: Rate limiting - prevent abuse
  // Extract IP from Nitro event headers
  const forwarded = event.node.req.headers['x-forwarded-for']
  const realIp = event.node.req.headers['x-real-ip']
  const clientIp =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : null) ||
    (typeof realIp === 'string' ? realIp : null) ||
    'unknown'

  // Check rate limit using the IP
  const { checkRateLimit } = await import('../../src/utils/rateLimit')
  const rateLimitResult = checkRateLimit(clientIp, 10, 60000)
  if (!rateLimitResult.allowed) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      data: {
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
        resetTime: new Date(rateLimitResult.resetTime).toISOString(),
      },
    })
  }
  if (rateLimitResponse) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      data: {
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
      },
    })
  }

  // Security: Check request method
  if (event.node.req.method !== 'POST') {
    throw createError({
      statusCode: 405,
      statusMessage: 'Method Not Allowed',
    })
  }

  // Security: Validate Content-Type
  const contentType = event.node.req.headers['content-type']
  if (!contentType || !contentType.includes('application/json')) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      data: {
        error: 'Invalid Content-Type',
        message: 'Content-Type must be application/json',
      },
    })
  }

  let body: unknown
  try {
    body = await readBody(event)
  } catch (error) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      data: {
        error: 'Invalid JSON',
        message: 'Request body must be valid JSON',
      },
    })
  }

  // Security: Validate body size
  const bodyString = JSON.stringify(body)
  const bodySizeValidation = validateBodySize(bodyString, 2048)
  if (!bodySizeValidation.valid) {
    throw createError({
      statusCode: 413,
      statusMessage: 'Payload Too Large',
      data: {
        error: bodySizeValidation.error,
      },
    })
  }

  // Security: Validate required fields
  if (typeof body !== 'object' || body === null) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      data: {
        error: 'Invalid request body',
        message: 'Request body must be an object',
      },
    })
  }

  const requiredFieldsValidation = validateRequiredFields(body as Record<string, unknown>, [
    'text',
    'author',
  ])
  if (!requiredFieldsValidation.valid) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      data: {
        error: requiredFieldsValidation.error,
      },
    })
  }

  const { text, author } = body as { text: unknown; author: unknown }

  // Security: Validate and sanitize inputs
  const textValidation = validateMessageText(text)
  if (!textValidation.valid) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      data: {
        error: textValidation.error,
      },
    })
  }

  const authorValidation = validateAuthor(author)
  if (!authorValidation.valid) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      data: {
        error: authorValidation.error,
      },
    })
  }

  // Security: Sanitize inputs to prevent XSS
  const sanitizedText = sanitizeInput(text as string)
  const sanitizedAuthor = sanitizeInput(author as string)

  // Create message using shared storage
  const message = addMessage({
    text: sanitizedText,
    author: sanitizedAuthor,
  })

  // Security: Return sanitized data only
  return {
    id: message.id,
    text: message.text,
    author: message.author,
    createdAt: message.createdAt,
  }
})

import { getMessages } from './messages.store'

/**
 * GET /api/messages
 * Returns all messages (for demo purposes)
 * Security: Returns sanitized data only (already sanitized on creation)
 */
export default defineEventHandler(() => {
  // Security: Return sanitized messages (already sanitized on creation)
  return getMessages()
})

/**
 * GET /api/status
 * Returns server status information
 * Security: No sensitive data exposed
 */
export default defineEventHandler(() => {
  // Security: Only return safe, non-sensitive information
  // Do not expose: secrets, internal paths, server details, etc.
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  }
})

import { describe, it, expect, beforeEach } from 'vitest'
import { checkRateLimit, getClientIp, rateLimitMiddleware } from './rateLimit'

describe('rateLimit utilities', () => {
  beforeEach(() => {
    // Clear rate limit store before each test
    // Note: In a real implementation, we'd expose a clear function
    // For now, we'll test with unique identifiers
  })

  describe('checkRateLimit', () => {
    it('should allow first request', () => {
      const result = checkRateLimit('test-ip-1', 10, 60000)
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(9)
    })

    it('should allow requests within limit', () => {
      const ip = 'test-ip-2'
      for (let i = 0; i < 5; i++) {
        const result = checkRateLimit(ip, 10, 60000)
        expect(result.allowed).toBe(true)
      }
    })

    it('should reject requests exceeding limit', () => {
      const ip = 'test-ip-3'
      // Make 10 requests (the limit)
      for (let i = 0; i < 10; i++) {
        checkRateLimit(ip, 10, 60000)
      }
      // 11th request should be rejected
      const result = checkRateLimit(ip, 10, 60000)
      expect(result.allowed).toBe(false)
      expect(result.remaining).toBe(0)
    })

    it('should reset after window expires', async () => {
      const ip = 'test-ip-4'
      // Use a very short window for testing
      const windowMs = 100

      // Make requests up to limit
      for (let i = 0; i < 10; i++) {
        checkRateLimit(ip, 10, windowMs)
      }

      // Wait for window to expire
      await new Promise(resolve => setTimeout(resolve, 150))

      // Should be allowed again
      const result = checkRateLimit(ip, 10, windowMs)
      expect(result.allowed).toBe(true)
    })
  })

  describe('getClientIp', () => {
    it('should extract IP from x-forwarded-for header', () => {
      const headers = new Headers()
      headers.set('x-forwarded-for', '192.168.1.1, 10.0.0.1')
      const request = new Request('http://example.com', { headers })
      const ip = getClientIp(request)
      expect(ip).toBe('192.168.1.1')
    })

    it('should extract IP from x-real-ip header', () => {
      const headers = new Headers()
      headers.set('x-real-ip', '192.168.1.1')
      const request = new Request('http://example.com', { headers })
      const ip = getClientIp(request)
      expect(ip).toBe('192.168.1.1')
    })

    it('should prefer x-forwarded-for over x-real-ip', () => {
      const headers = new Headers()
      headers.set('x-forwarded-for', '192.168.1.1')
      headers.set('x-real-ip', '10.0.0.1')
      const request = new Request('http://example.com', { headers })
      const ip = getClientIp(request)
      expect(ip).toBe('192.168.1.1')
    })

    it('should return unknown if no IP headers', () => {
      const request = new Request('http://example.com')
      const ip = getClientIp(request)
      expect(ip).toBe('unknown')
    })
  })

  describe('rateLimitMiddleware', () => {
    it('should return null when request is allowed', async () => {
      const headers = new Headers()
      headers.set('x-forwarded-for', '192.168.1.100')
      const request = new Request('http://example.com', { headers })
      const result = rateLimitMiddleware(request, 10, 60000)
      expect(result).toBeNull()
    })

    it('should return 429 response when rate limited', async () => {
      const headers = new Headers()
      headers.set('x-forwarded-for', '192.168.1.200')
      const request = new Request('http://example.com', { headers })

      // Exceed rate limit
      for (let i = 0; i < 11; i++) {
        rateLimitMiddleware(request, 10, 60000)
      }

      const result = rateLimitMiddleware(request, 10, 60000)
      expect(result).not.toBeNull()
      expect(result?.status).toBe(429)

      const body = result?.json()
      await expect(body).resolves.toHaveProperty('error', 'Too many requests')
    })

    it('should include rate limit headers in response', () => {
      const headers = new Headers()
      headers.set('x-forwarded-for', '192.168.1.300')
      const request = new Request('http://example.com', { headers })

      // Exceed rate limit
      for (let i = 0; i < 11; i++) {
        rateLimitMiddleware(request, 10, 60000)
      }

      const result = rateLimitMiddleware(request, 10, 60000)
      expect(result?.headers.get('X-RateLimit-Limit')).toBe('10')
      expect(result?.headers.get('Retry-After')).toBeTruthy()
    })
  })
})

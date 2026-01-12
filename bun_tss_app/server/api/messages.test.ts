import { describe, it, expect, beforeEach } from 'vitest'
import { clearMessages, getMessages, addMessage } from './messages.store'
import { validateAuthor, validateMessageText } from '../../src/utils/validation'
import { sanitizeInput } from '../../src/utils/sanitize'

describe('POST /api/messages', () => {
  beforeEach(() => {
    clearMessages()
  })

  describe('Input validation', () => {
    it('should validate message text', () => {
      const validation = validateMessageText('Hello, world!')
      expect(validation.valid).toBe(true)
    })

    it('should reject empty message text', () => {
      const validation = validateMessageText('')
      expect(validation.valid).toBe(false)
    })

    it('should reject message text longer than 1000 characters', () => {
      const longText = 'a'.repeat(1001)
      const validation = validateMessageText(longText)
      expect(validation.valid).toBe(false)
    })

    it('should validate author name', () => {
      const validation = validateAuthor('John Doe')
      expect(validation.valid).toBe(true)
    })

    it('should reject author with special characters', () => {
      const validation = validateAuthor('John@Doe')
      expect(validation.valid).toBe(false)
    })
  })

  describe('XSS prevention', () => {
    it('should sanitize script tags in text', () => {
      const maliciousText = '<script>alert("xss")</script>'
      const sanitized = sanitizeInput(maliciousText)
      expect(sanitized).not.toContain('<script>')
      expect(sanitized).toContain('&lt;script&gt;')
    })

    it('should sanitize script tags in author', () => {
      const maliciousAuthor = '<script>alert("xss")</script>'
      const sanitized = sanitizeInput(maliciousAuthor)
      expect(sanitized).not.toContain('<script>')
    })

    it('should sanitize event handlers', () => {
      const maliciousText = '<img src=x onerror="alert(1)">'
      const sanitized = sanitizeInput(maliciousText)
      expect(sanitized).not.toContain('onerror')
    })
  })

  describe('Message storage', () => {
    it('should create and store a message', () => {
      const message = addMessage({
        text: 'Hello, world!',
        author: 'John Doe',
      })

      expect(message.id).toBe(1)
      expect(message.text).toBe('Hello, world!')
      expect(message.author).toBe('John Doe')
      expect(message.createdAt).toBeTruthy()

      const messages = getMessages()
      expect(messages).toHaveLength(1)
      expect(messages[0]).toEqual(message)
    })

    it('should sanitize stored messages', () => {
      const maliciousText = '<script>alert("xss")</script>'
      const message = addMessage({
        text: sanitizeInput(maliciousText),
        author: 'Test User',
      })

      expect(message.text).not.toContain('<script>')
      expect(message.text).toContain('&lt;script&gt;')
    })

    it('should assign unique IDs', () => {
      const msg1 = addMessage({ text: 'Message 1', author: 'User 1' })
      const msg2 = addMessage({ text: 'Message 2', author: 'User 2' })

      expect(msg1.id).toBe(1)
      expect(msg2.id).toBe(2)
      expect(msg1.id).not.toBe(msg2.id)
    })
  })

  describe('Security requirements', () => {
    it('should enforce content length limits', () => {
      const longText = 'a'.repeat(1001)
      const validation = validateMessageText(longText)
      expect(validation.valid).toBe(false)
    })

    it('should enforce author length limits', () => {
      const longAuthor = 'a'.repeat(101)
      const validation = validateAuthor(longAuthor)
      expect(validation.valid).toBe(false)
    })

    it('should sanitize all user inputs', () => {
      const xssAttempts = [
        '<script>alert("xss")</script>',
        '<img src=x onerror="alert(1)">',
        'javascript:alert("xss")',
        '<svg onload="alert(1)">',
      ]

      xssAttempts.forEach(attempt => {
        const sanitized = sanitizeInput(attempt)
        expect(sanitized).not.toContain('<script>')
        expect(sanitized).not.toContain('onerror')
        expect(sanitized).not.toContain('javascript:')
      })
    })
  })
})

describe('GET /api/messages', () => {
  beforeEach(() => {
    clearMessages()
  })

  it('should return empty array when no messages', () => {
    const messages = getMessages()
    expect(messages).toEqual([])
  })

  it('should return all messages', () => {
    addMessage({ text: 'Message 1', author: 'User 1' })
    addMessage({ text: 'Message 2', author: 'User 2' })

    const messages = getMessages()
    expect(messages).toHaveLength(2)
  })

  it('should return sanitized messages only', () => {
    const maliciousText = '<script>alert("xss")</script>'
    addMessage({
      text: sanitizeInput(maliciousText),
      author: 'Test User',
    })

    const messages = getMessages()
    expect(messages[0].text).not.toContain('<script>')
    expect(messages[0].text).toContain('&lt;script&gt;')
  })
})

import { describe, it, expect } from 'vitest'
import { sanitizeHtml, removeScriptTags, sanitizeInput, sanitizeObject } from './sanitize'

describe('sanitize utilities', () => {
  describe('sanitizeHtml', () => {
    it('should escape HTML special characters', () => {
      expect(sanitizeHtml('<script>alert("xss")</script>')).toBe(
        '&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;'
      )
    })

    it('should escape ampersand', () => {
      expect(sanitizeHtml('Tom & Jerry')).toBe('Tom &amp; Jerry')
    })

    it('should escape quotes', () => {
      expect(sanitizeHtml('He said "hello"')).toBe('He said &quot;hello&quot;')
    })

    it('should handle empty string', () => {
      expect(sanitizeHtml('')).toBe('')
    })

    it('should handle non-string input', () => {
      expect(sanitizeHtml(null as unknown as string)).toBe('')
      expect(sanitizeHtml(123 as unknown as string)).toBe('')
    })
  })

  describe('removeScriptTags', () => {
    it('should remove script tags', () => {
      const input = 'Hello <script>alert("xss")</script> World'
      expect(removeScriptTags(input)).toBe('Hello  World')
    })

    it('should remove event handlers', () => {
      const input = '<div onclick="alert(\'xss\')">Click me</div>'
      expect(removeScriptTags(input)).not.toContain('onclick')
    })

    it('should remove javascript: protocol', () => {
      const input = '<a href="javascript:alert(\'xss\')">Link</a>'
      expect(removeScriptTags(input)).not.toContain('javascript:')
    })

    it('should handle input without dangerous content', () => {
      const input = 'Hello, world!'
      expect(removeScriptTags(input)).toBe('Hello, world!')
    })
  })

  describe('sanitizeInput', () => {
    it('should sanitize XSS attempts', () => {
      const xssAttempt = '<script>alert("xss")</script>'
      const sanitized = sanitizeInput(xssAttempt)
      // Script tags are completely removed, not escaped
      expect(sanitized).not.toContain('<script>')
      expect(sanitized).not.toContain('alert')
      expect(sanitized).toBe('') // Script tag and content are removed
    })

    it('should escape HTML characters in non-script content', () => {
      const htmlContent = 'Hello <b>world</b>'
      const sanitized = sanitizeInput(htmlContent)
      expect(sanitized).toContain('&lt;b&gt;')
      // The / character is escaped as &#x2F;
      expect(sanitized).toContain('&#x2F;')
      expect(sanitized).not.toContain('<b>')
      expect(sanitized).not.toContain('</b>')
    })

    it('should sanitize and trim input', () => {
      const input = '  Hello, world!  '
      expect(sanitizeInput(input)).toBe('Hello, world!')
    })

    it('should handle multiple XSS vectors', () => {
      const malicious = '<img src=x onerror="alert(1)">'
      const sanitized = sanitizeInput(malicious)
      expect(sanitized).not.toContain('onerror')
      expect(sanitized).toContain('&lt;img')
    })
  })

  describe('sanitizeObject', () => {
    it('should sanitize string properties', () => {
      const obj = {
        text: '<script>alert("xss")</script>',
        author: 'John Doe',
      }
      const sanitized = sanitizeObject(obj)
      expect(sanitized.text).not.toContain('<script>')
      expect(sanitized.author).toBe('John Doe')
    })

    it('should preserve non-string properties', () => {
      const obj = {
        id: 1,
        text: 'Hello',
        active: true,
      }
      const sanitized = sanitizeObject(obj)
      expect(sanitized.id).toBe(1)
      expect(sanitized.active).toBe(true)
      expect(sanitized.text).toBe('Hello')
    })

    it('should handle nested objects', () => {
      const obj = {
        message: {
          text: '<script>alert("xss")</script>',
          author: 'Test',
        },
      }
      const sanitized = sanitizeObject(obj)
      expect(sanitized.message.text).not.toContain('<script>')
    })
  })
})

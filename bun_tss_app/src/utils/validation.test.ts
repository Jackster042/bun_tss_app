import { describe, it, expect } from 'vitest'
import {
  validateString,
  validateAuthor,
  validateMessageText,
  validateBodySize,
  validateRequiredFields,
} from './validation'

describe('validation utilities', () => {
  describe('validateString', () => {
    it('should validate a valid string', () => {
      const result = validateString('hello', 'test')
      expect(result.valid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should reject non-string values', () => {
      const result = validateString(123, 'test')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('must be a string')
    })

    it('should reject strings shorter than minLength', () => {
      const result = validateString('', 'test', 1)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('at least')
    })

    it('should reject strings longer than maxLength', () => {
      const longString = 'a'.repeat(1001)
      const result = validateString(longString, 'test', 1, 1000)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('at most')
    })
  })

  describe('validateAuthor', () => {
    it('should validate a valid author name', () => {
      const result = validateAuthor('John Doe')
      expect(result.valid).toBe(true)
    })

    it('should validate author with hyphen', () => {
      const result = validateAuthor('Mary-Jane')
      expect(result.valid).toBe(true)
    })

    it('should validate author with apostrophe', () => {
      const result = validateAuthor("O'Brien")
      expect(result.valid).toBe(true)
    })

    it('should reject author with special characters', () => {
      const result = validateAuthor('John@Doe')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('alphanumeric')
    })

    it('should reject author with HTML tags', () => {
      const result = validateAuthor('<script>alert("xss")</script>')
      expect(result.valid).toBe(false)
    })

    it('should reject author longer than 100 characters', () => {
      const longAuthor = 'a'.repeat(101)
      const result = validateAuthor(longAuthor)
      expect(result.valid).toBe(false)
    })
  })

  describe('validateMessageText', () => {
    it('should validate a valid message', () => {
      const result = validateMessageText('Hello, world!')
      expect(result.valid).toBe(true)
    })

    it('should reject empty message', () => {
      const result = validateMessageText('')
      expect(result.valid).toBe(false)
    })

    it('should reject message longer than 1000 characters', () => {
      const longMessage = 'a'.repeat(1001)
      const result = validateMessageText(longMessage)
      expect(result.valid).toBe(false)
    })
  })

  describe('validateBodySize', () => {
    it('should validate body within size limit', () => {
      const body = JSON.stringify({ text: 'hello', author: 'test' })
      const result = validateBodySize(body, 2048)
      expect(result.valid).toBe(true)
    })

    it('should reject body exceeding size limit', () => {
      const largeBody = 'a'.repeat(3000)
      const result = validateBodySize(largeBody, 2048)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('too large')
    })
  })

  describe('validateRequiredFields', () => {
    it('should validate all required fields present', () => {
      const obj = { text: 'hello', author: 'test' }
      const result = validateRequiredFields(obj, ['text', 'author'])
      expect(result.valid).toBe(true)
    })

    it('should reject missing required field', () => {
      const obj = { text: 'hello' }
      const result = validateRequiredFields(obj, ['text', 'author'])
      expect(result.valid).toBe(false)
      expect(result.error).toContain('Missing required field')
    })

    it('should reject null or undefined fields', () => {
      const obj = { text: 'hello', author: null }
      const result = validateRequiredFields(obj, ['text', 'author'])
      expect(result.valid).toBe(false)
    })
  })
})

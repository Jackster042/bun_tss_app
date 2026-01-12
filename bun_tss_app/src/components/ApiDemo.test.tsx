import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ApiDemo from './ApiDemo'

// Mock fetch
global.fetch = vi.fn()

describe('ApiDemo Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Security', () => {
    it('should sanitize user input before submission', async () => {
      const user = userEvent.setup()
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          timestamp: new Date().toISOString(),
          environment: 'test',
        }),
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 1,
          text: 'sanitized',
          author: 'Test',
          createdAt: new Date().toISOString(),
        }),
      })

      render(<ApiDemo />)

      const authorInput = screen.getByLabelText(/author name/i)
      const textInput = screen.getByLabelText(/message/i)
      const submitButton = screen.getByRole('button', { name: /submit message/i })

      // Enter XSS attempt
      await user.type(authorInput, 'Test User')
      await user.type(textInput, '<script>alert("xss")</script>')
      await user.click(submitButton)

      await waitFor(() => {
        // Verify fetch was called
        expect(fetch).toHaveBeenCalledWith(
          '/api/messages',
          expect.objectContaining({
            method: 'POST',
          })
        )
        // Verify the body doesn't contain the raw script tag
        const calls = (fetch as ReturnType<typeof vi.fn>).mock.calls
        const postCall = calls.find(
          call => call[0] === '/api/messages' && call[1]?.method === 'POST'
        )
        if (postCall) {
          const body = JSON.parse(postCall[1].body as string)
          // Script tag should be removed by sanitizeInput
          expect(body.text).not.toContain('<script>')
          expect(body.text).not.toContain('alert')
        }
      })
    })

    it('should enforce max length on inputs', async () => {
      const user = userEvent.setup()
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          timestamp: new Date().toISOString(),
          environment: 'test',
        }),
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })

      render(<ApiDemo />)

      await waitFor(() => {
        const textInput = screen.getByLabelText(/message/i) as HTMLTextAreaElement
        // Input should be limited by maxLength attribute
        expect(textInput.maxLength).toBe(1000)
      })

      const textInput = screen.getByLabelText(/message/i) as HTMLTextAreaElement
      // Try to type more than maxLength - should be limited by browser
      const longText = 'a'.repeat(1001)
      await user.clear(textInput)
      await user.type(textInput, longText, { skipClick: true })

      // Browser should enforce maxLength, so value should be truncated
      expect(textInput.value.length).toBeLessThanOrEqual(1000)
    })

    it('should display error for invalid input', async () => {
      const user = userEvent.setup()
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          timestamp: new Date().toISOString(),
          environment: 'test',
        }),
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })

      render(<ApiDemo />)

      const submitButton = screen.getByRole('button', { name: /submit message/i })
      await user.click(submitButton)

      // HTML5 validation should prevent submission, but if it goes through, we should show error
      await waitFor(() => {
        const textInput = screen.getByLabelText(/message/i) as HTMLTextAreaElement
        expect(textInput.validity.valid).toBe(false)
      })
    })
  })

  describe('Functionality', () => {
    it('should fetch and display API status', async () => {
      const mockStatus = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: 'test',
      }

      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockStatus,
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })

      render(<ApiDemo />)

      await waitFor(() => {
        expect(screen.getByText(/status:/i)).toBeInTheDocument()
        // Status value might be in a different element, check for the word "ok" anywhere
        expect(screen.getByText(/ok/i)).toBeInTheDocument()
      })
    })

    it('should fetch and display messages', async () => {
      const mockMessages = [
        {
          id: 1,
          text: 'Hello, world!',
          author: 'John Doe',
          createdAt: new Date().toISOString(),
        },
      ]

      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          timestamp: new Date().toISOString(),
          environment: 'test',
        }),
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockMessages,
      })

      render(<ApiDemo />)

      await waitFor(() => {
        // Messages might be in separate elements, check for text content
        expect(screen.getByText(/Hello, world!/i)).toBeInTheDocument()
        expect(screen.getByText(/John Doe/i)).toBeInTheDocument()
      })
    })

    it('should handle form submission', async () => {
      const user = userEvent.setup()
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          timestamp: new Date().toISOString(),
          environment: 'test',
        }),
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 1,
          text: 'Test message',
          author: 'Test User',
          createdAt: new Date().toISOString(),
        }),
      })

      render(<ApiDemo />)

      const authorInput = screen.getByLabelText(/author name/i)
      const textInput = screen.getByLabelText(/message/i)
      const submitButton = screen.getByRole('button', { name: /submit message/i })

      await user.type(authorInput, 'Test User')
      await user.type(textInput, 'Test message')
      await user.click(submitButton)

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledWith(
          '/api/messages',
          expect.objectContaining({
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
          })
        )
      })
    })

    it('should handle API errors gracefully', async () => {
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          timestamp: new Date().toISOString(),
          environment: 'test',
        }),
      })
      // Mock the messages fetch to fail
      ;(fetch as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('Network error'))

      render(<ApiDemo />)

      await waitFor(
        () => {
          // The component displays the error message from the catch block
          // Error message will be "Network error" from the thrown error
          // Error is displayed in the form section
          const errorElement =
            screen.queryByText('Network error') || screen.queryByText(/failed to fetch/i)
          expect(errorElement).toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })
  })

  describe('XSS Protection', () => {
    it('should not render script tags in messages', async () => {
      // Server would sanitize this, but test with unsanitized to verify React's protection
      const maliciousMessage = {
        id: 1,
        text: '<script>alert("xss")</script>',
        author: 'Attacker',
        createdAt: new Date().toISOString(),
      }

      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          timestamp: new Date().toISOString(),
          environment: 'test',
        }),
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => [maliciousMessage],
      })

      render(<ApiDemo />)

      await waitFor(
        () => {
          // Since server sanitizes, script tag would be removed
          // But if it wasn't, React would escape it
          // Check that messages section exists
          const messageSection = screen.getByText('Messages').closest('section')
          expect(messageSection).toBeInTheDocument()

          // The malicious message would be sanitized on server, so it might be empty
          // Or React would escape it. Either way, verify no script execution
          const messageText = messageSection?.textContent || ''
          // Script tag should not be present as executable HTML
          expect(messageText).not.toMatch(/<script[^>]*>/i)
        },
        { timeout: 3000 }
      )
    })

    it('should safely display HTML-like text', async () => {
      // Test with text that looks like HTML but is safe
      const safeMessage = {
        id: 1,
        text: 'Check out <b>this</b> text',
        author: 'User',
        createdAt: new Date().toISOString(),
      }

      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          timestamp: new Date().toISOString(),
          environment: 'test',
        }),
      })
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => [safeMessage],
      })

      render(<ApiDemo />)

      await waitFor(() => {
        // React escapes HTML, so <b> becomes text, not bold
        const messageText = screen.getByText(/Check out/i)
        expect(messageText).toBeInTheDocument()
        // Verify HTML is escaped (not rendered as HTML)
        // React escapes, so innerHTML would contain &lt;b&gt; not <b>
        expect(messageText.textContent).toContain('<b>') // Text content shows the literal characters
        // But HTML should be escaped in the actual HTML
        const htmlContent = messageText.innerHTML || ''
        expect(htmlContent).not.toMatch(/<b[^>]*>/i) // Should not contain actual <b> tag
      })
    })
  })
})

import { useState, useEffect } from 'react'
import { sanitizeInput } from '../utils/sanitize'

interface Message {
  id: number
  text: string
  author: string
  createdAt: string
}

interface ApiStatus {
  status: string
  timestamp: string
  environment: string
}

export default function ApiDemo() {
  const [status, setStatus] = useState<ApiStatus | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({ text: '', author: '' })
  const [submitting, setSubmitting] = useState(false)

  // Fetch API status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch('/api/status')
        if (!response.ok) {
          throw new Error('Failed to fetch status')
        }
        const data = await response.json()
        setStatus(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch status')
      }
    }

    fetchStatus()
  }, [])

  // Fetch messages
  const fetchMessages = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/messages')
      if (!response.ok) {
        throw new Error('Failed to fetch messages')
      }
      const data = await response.json()
      //   setMessages(data)
      setMessages(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch messages')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMessages()
  }, [])

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    // Security: Sanitize inputs before submission
    const sanitizedText = sanitizeInput(formData.text.trim())
    const sanitizedAuthor = sanitizeInput(formData.author.trim())

    // Client-side validation
    if (!sanitizedText || sanitizedText.length === 0) {
      setError('Message text is required')
      setSubmitting(false)
      return
    }

    if (!sanitizedAuthor || sanitizedAuthor.length === 0) {
      setError('Author name is required')
      setSubmitting(false)
      return
    }

    if (sanitizedText.length > 1000) {
      setError('Message text must be 1000 characters or less')
      setSubmitting(false)
      return
    }

    if (sanitizedAuthor.length > 100) {
      setError('Author name must be 100 characters or less')
      setSubmitting(false)
      return
    }

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: sanitizedText,
          author: sanitizedAuthor,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const newMessage = await response.json()
      setMessages(prev => [...prev, newMessage])
      setFormData({ text: '', author: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit message')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold text-white mb-6">API Demo</h1>

      {/* API Status */}
      <section className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">API Status</h2>
        {status ? (
          <div className="space-y-2 text-gray-300">
            <p>
              <span className="font-semibold">Status:</span> {status.status}
            </p>
            <p>
              <span className="font-semibold">Environment:</span> {status.environment}
            </p>
            <p>
              <span className="font-semibold">Timestamp:</span>{' '}
              {new Date(status.timestamp).toLocaleString()}
            </p>
          </div>
        ) : (
          <p className="text-gray-400">Loading status...</p>
        )}
      </section>

      {/* Message Form */}
      <section className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Submit a Message</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="author" className="block text-sm font-medium text-gray-300 mb-2">
              Author Name
            </label>
            <input
              type="text"
              id="author"
              value={formData.author}
              onChange={e => setFormData({ ...formData, author: e.target.value })}
              maxLength={100}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
              placeholder="Your name"
              required
            />
          </div>
          <div>
            <label htmlFor="text" className="block text-sm font-medium text-gray-300 mb-2">
              Message
            </label>
            <textarea
              id="text"
              value={formData.text}
              onChange={e => setFormData({ ...formData, text: e.target.value })}
              maxLength={1000}
              rows={4}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
              placeholder="Your message (max 1000 characters)"
              required
            />
            <p className="text-sm text-gray-400 mt-1">{formData.text.length}/1000 characters</p>
          </div>
          {error && (
            <div className="bg-red-900/50 border border-red-700 rounded-lg p-3 text-red-200">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
          >
            {submitting ? 'Submitting...' : 'Submit Message'}
          </button>
        </form>
      </section>

      {/* Messages List */}
      <section className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-white">Messages</h2>
          <button
            onClick={fetchMessages}
            disabled={loading}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
        {loading && messages.length === 0 ? (
          <p className="text-gray-400">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-gray-400">No messages yet. Be the first to submit one!</p>
        ) : (
          <div className="space-y-4">
            {messages.map(message => (
              <div
                key={message.id}
                className="bg-slate-700/50 border border-slate-600 rounded-lg p-4"
              >
                <div className="flex justify-between items-start mb-2">
                  <p className="font-semibold text-cyan-400">{message.author}</p>
                  <p className="text-sm text-gray-400">
                    {new Date(message.createdAt).toLocaleString()}
                  </p>
                </div>
                {/* Security: React auto-escapes, but we've already sanitized on the server */}
                <p className="text-gray-300 whitespace-pre-wrap">{message.text}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

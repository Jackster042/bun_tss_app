/**
 * Shared message storage
 * In production, replace with a proper database
 */
export interface Message {
  id: number
  text: string
  author: string
  createdAt: string
}

const messages: Message[] = []
let nextId = 1

export function addMessage(message: Omit<Message, 'id' | 'createdAt'>): Message {
  const newMessage: Message = {
    id: nextId++,
    ...message,
    createdAt: new Date().toISOString(),
  }
  messages.push(newMessage)
  return newMessage
}

export function getMessages(): Message[] {
  return [...messages] // Return a copy to prevent external mutation
}

export function clearMessages(): void {
  messages.length = 0
  nextId = 1
}

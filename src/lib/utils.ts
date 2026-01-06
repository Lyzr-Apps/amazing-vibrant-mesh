import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function extractCitations(text: string): string[] {
  const citationPattern = /\[(?:source|cite|reference|doc):?\s*([^\]]+)\]/gi
  const matches = text.matchAll(citationPattern)
  return Array.from(matches).map((m) => m[1])
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    console.error('Failed to copy to clipboard:', error)
    return false
  }
}

export function parseAgentResponse(response: any): {
  text: string
  citations: Array<{ source: string; excerpt?: string }>
  suggestedQuestions: string[]
} {
  let text = ''
  let citations: Array<{ source: string; excerpt?: string }> = []
  let suggestedQuestions: string[] = []

  // Handle different response formats from the agent
  if (typeof response === 'string') {
    text = response
  } else if (typeof response === 'object' && response !== null) {
    // Try different response formats
    text =
      response.answer ||
      response.result ||
      response.response ||
      response.message ||
      response.text ||
      JSON.stringify(response)

    // Extract citations if present
    if (response.citations && Array.isArray(response.citations)) {
      citations = response.citations
    } else if (response.sources && Array.isArray(response.sources)) {
      citations = response.sources
    }

    // Extract suggested questions if present
    if (response.suggested_questions && Array.isArray(response.suggested_questions)) {
      suggestedQuestions = response.suggested_questions.slice(0, 3)
    } else if (response.follow_up_questions && Array.isArray(response.follow_up_questions)) {
      suggestedQuestions = response.follow_up_questions.slice(0, 3)
    }
  }

  return {
    text: typeof text === 'string' ? text : JSON.stringify(text),
    citations,
    suggestedQuestions,
  }
}

'use client'

import React, { useRef, useEffect, useState } from 'react'
import { FiSend, FiCopy, FiCheck } from 'react-icons/fi'
import { ChatMessage } from '@/lib/types'
import { formatDate, copyToClipboard } from '@/lib/utils'
import CitationCard from './CitationCard'

interface ChatAreaProps {
  messages: ChatMessage[]
  isLoading?: boolean
  onSendMessage: (message: string) => Promise<void>
  suggestedQuestions?: string[]
}

export default function ChatArea({
  messages,
  isLoading = false,
  onSendMessage,
  suggestedQuestions = [],
}: ChatAreaProps) {
  const [input, setInput] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const message = input.trim()
    setInput('')
    await onSendMessage(message)
  }

  const handleCopyMessage = async (id: string, content: string) => {
    const success = await copyToClipboard(content)
    if (success) {
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    }
  }

  const handleSuggestedQuestion = async (question: string) => {
    await onSendMessage(question)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <FiSend className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Start a Conversation</h2>
            <p className="text-muted-foreground max-w-xs">
              Ask questions about your documents and get instant answers powered by AI
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex animate-slideUp ${
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-2xl rounded-lg p-4 ${
                    message.type === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-none'
                      : 'bg-card text-foreground rounded-bl-none border border-border'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <p className={`text-xs mt-2 ${
                    message.type === 'user'
                      ? 'text-primary-foreground/60'
                      : 'text-muted-foreground'
                  }`}>
                    {formatDate(message.timestamp)}
                  </p>

                  {/* Copy Button for Assistant Messages */}
                  {message.type === 'assistant' && (
                    <button
                      onClick={() => handleCopyMessage(message.id, message.content)}
                      className={`mt-2 p-1.5 rounded transition-all flex items-center gap-1 text-xs ${
                        copiedId === message.id
                          ? 'text-green-400'
                          : 'text-muted-foreground hover:bg-card'
                      }`}
                    >
                      {copiedId === message.id ? (
                        <>
                          <FiCheck className="w-3 h-3" /> Copied
                        </>
                      ) : (
                        <>
                          <FiCopy className="w-3 h-3" /> Copy
                        </>
                      )}
                    </button>
                  )}

                  {/* Citations */}
                  {message.type === 'assistant' && message.citations && (
                    <CitationCard citations={message.citations} />
                  )}

                  {/* Suggested Questions */}
                  {message.type === 'assistant' && message.suggestedQuestions && message.suggestedQuestions.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        Follow-up Questions
                      </p>
                      <div className="space-y-1.5">
                        {message.suggestedQuestions.map((question, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSuggestedQuestion(question)}
                            className={`w-full text-left text-xs p-2 rounded transition-all hover:bg-background/50 ${
                              message.type === 'user'
                                ? 'text-primary-foreground/70 hover:text-primary-foreground'
                                : 'text-primary'
                            }`}
                          >
                            {question}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-card rounded-lg p-4 rounded-bl-none border border-border">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse-glow"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse-glow" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse-glow" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            {/* Suggested Questions (First response) */}
            {suggestedQuestions.length > 0 && messages.length === 1 && (
              <div className="flex justify-start mt-6">
                <div className="w-full max-w-xs lg:max-w-2xl">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Try asking about:
                  </p>
                  <div className="space-y-2">
                    {suggestedQuestions.map((question, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSuggestedQuestion(question)}
                        className="w-full text-left text-sm p-3 rounded-lg bg-card/50 border border-border hover:border-primary/50 hover:bg-card transition-all"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-border p-4 bg-background/95 backdrop-blur">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSendMessage(e as any)
              }
            }}
            placeholder="Ask a question... (Enter to send)"
            disabled={isLoading}
            className="flex-1 bg-card border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            <FiSend className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  )
}

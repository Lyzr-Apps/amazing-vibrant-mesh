/**
 * MAIN PAGE - Build your UI here!
 *
 * FILE STRUCTURE (DO NOT CHANGE):
 * - app/page.tsx       ← YOU ARE HERE - main page
 * - app/layout.tsx     ← root layout (pre-configured)
 * - app/error.tsx      ← error boundary (pre-configured)
 * - app/not-found.tsx  ← 404 page (pre-configured)
 * - app/loading.tsx    ← loading state (pre-configured)
 * - app/api/           ← API routes
 * - src/components/ui/ ← shadcn/ui components
 * - src/lib/utils.ts   ← cn() helper
 *
 * ⚠️ NEVER create src/app/ - files go in app/ directly!
 * ⚠️ NEVER create error.tsx, not-found.tsx - use the ones here!
 * ⚠️ NEVER import from 'next/document' - App Router doesn't use it!
 */

'use client'

import React, { useState, useCallback, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import ChatArea from '@/components/ChatArea'
import UploadZone from '@/components/UploadZone'
import { ChatMessage, ChatHistory, Document, Citation } from '@/lib/types'
import { generateId, parseAgentResponse, formatDate } from '@/lib/utils'

const AGENT_ID = '695d469ddc97770fcb84f7e2'
const KNOWLEDGE_BASE_NAME = 'pdfdocumentlibraryiuvm'

export default function HomePage() {
  // Chat state
  const [chatHistories, setChatHistories] = useState<ChatHistory[]>([])
  const [activeHistory, setActiveHistory] = useState<ChatHistory | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [documents, setDocuments] = useState<Document[]>([])
  const [uploadProgress, setUploadProgress] = useState(false)

  // State for inline alerts
  const [alert, setAlert] = useState<{
    type: 'success' | 'error' | 'info'
    message: string
  } | null>(null)

  // Show alert
  const showAlert = (type: 'success' | 'error' | 'info', message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 4000)
  }

  // Load documents on mount
  useEffect(() => {
    const loadDocuments = async () => {
      try {
        const response = await fetch('/api/documents')
        if (response.ok) {
          const data = await response.json()
          if (data.documents) {
            const docs = data.documents.map((doc: any) => ({
              id: doc.id,
              name: doc.name,
              size: doc.size,
              uploadedAt: new Date(doc.uploadedAt),
              status: doc.status as 'uploaded' | 'indexing' | 'ready' | 'error',
              progress: doc.progress,
            }))
            setDocuments(docs)
          }
        }
      } catch (error) {
        console.error('Failed to load documents:', error)
      }
    }

    loadDocuments()
  }, [])

  // Create new chat
  const handleNewChat = useCallback(() => {
    const newHistory: ChatHistory = {
      id: generateId(),
      title: `Chat ${new Date().toLocaleDateString()}`,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    setChatHistories((prev) => [newHistory, ...prev])
    setActiveHistory(newHistory)
  }, [])

  // Send message
  const handleSendMessage = useCallback(
    async (message: string) => {
      if (!activeHistory || isLoading) return

      // Add user message
      const userMessage: ChatMessage = {
        id: generateId(),
        type: 'user',
        content: message,
        timestamp: new Date(),
      }

      const updatedHistory = {
        ...activeHistory,
        messages: [...activeHistory.messages, userMessage],
        updatedAt: new Date(),
      }

      setActiveHistory(updatedHistory)
      setChatHistories((prev) =>
        prev.map((h) => (h.id === updatedHistory.id ? updatedHistory : h))
      )

      setIsLoading(true)

      try {
        // Call chat API
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message,
            agent_id: AGENT_ID,
            session_id: activeHistory.id,
            user_id: 'user-app',
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to get response from agent')
        }

        const data = await response.json()

        if (!data.success) {
          throw new Error(data.error || 'Unknown error')
        }

        // Parse agent response
        const { text, citations, suggestedQuestions } = parseAgentResponse(
          data.response
        )

        // Create citations array
        const citationArray: Citation[] = citations.map((c: any, idx: number) => ({
          id: `citation-${idx}`,
          source: c.source || c,
          excerpt: c.excerpt,
          pageNumber: c.pageNumber,
        }))

        // Add assistant message
        const assistantMessage: ChatMessage = {
          id: generateId(),
          type: 'assistant',
          content: text,
          timestamp: new Date(),
          citations: citationArray.length > 0 ? citationArray : undefined,
          suggestedQuestions:
            suggestedQuestions.length > 0 ? suggestedQuestions : undefined,
        }

        const finalHistory = {
          ...updatedHistory,
          messages: [...updatedHistory.messages, assistantMessage],
          updatedAt: new Date(),
        }

        setActiveHistory(finalHistory)
        setChatHistories((prev) =>
          prev.map((h) => (h.id === finalHistory.id ? finalHistory : h))
        )

        showAlert('success', 'Response received!')
      } catch (error) {
        console.error('Failed to send message:', error)
        showAlert(
          'error',
          error instanceof Error ? error.message : 'Failed to send message'
        )

        // Remove user message on error
        const errorHistory = {
          ...updatedHistory,
          messages: updatedHistory.messages.slice(0, -1),
        }
        setActiveHistory(errorHistory)
        setChatHistories((prev) =>
          prev.map((h) => (h.id === errorHistory.id ? errorHistory : h))
        )
      } finally {
        setIsLoading(false)
      }
    },
    [activeHistory, isLoading]
  )

  // Handle file upload
  const handleUploadFiles = useCallback(async (files: File[]) => {
    setUploadProgress(true)

    try {
      const formData = new FormData()
      files.forEach((file) => {
        formData.append('files', file)
      })

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Upload failed')
      }

      // Add documents to state
      const newDocuments = files.map((file, idx) => ({
        id: data.asset_ids?.[idx] || `doc-${Date.now()}-${idx}`,
        name: file.name,
        size: file.size,
        uploadedAt: new Date(),
        status: 'ready' as const,
        progress: 100,
      }))

      setDocuments((prev) => [...prev, ...newDocuments])

      // Save documents to API
      for (const doc of newDocuments) {
        await fetch('/api/documents', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: doc.id,
            name: doc.name,
            size: doc.size,
            asset_id: doc.id,
          }),
        })
      }

      showAlert('success', `Successfully uploaded ${files.length} file(s)!`)
    } catch (error) {
      console.error('Upload failed:', error)
      showAlert(
        'error',
        error instanceof Error ? error.message : 'Failed to upload files'
      )
    } finally {
      setUploadProgress(false)
    }
  }, [])

  // Handle document deletion
  const handleDeleteDocument = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/documents?id=${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Delete failed')
      }

      setDocuments((prev) => prev.filter((doc) => doc.id !== id))
      showAlert('success', 'Document deleted successfully')
    } catch (error) {
      console.error('Delete failed:', error)
      showAlert('error', 'Failed to delete document')
    }
  }, [])

  // Handle delete history
  const handleDeleteHistory = useCallback((id: string) => {
    setChatHistories((prev) => prev.filter((h) => h.id !== id))
    if (activeHistory?.id === id) {
      setActiveHistory(null)
    }
  }, [activeHistory])

  // Initialize with a new chat if none exist
  useEffect(() => {
    if (chatHistories.length === 0 && !activeHistory) {
      handleNewChat()
    }
  }, [])

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        histories={chatHistories}
        activeHistory={activeHistory}
        onSelectHistory={setActiveHistory}
        onNewChat={handleNewChat}
        onDeleteHistory={handleDeleteHistory}
      >
        <UploadZone
          onUpload={handleUploadFiles}
          isLoading={uploadProgress}
          documents={documents}
          onDocumentDelete={handleDeleteDocument}
        />
      </Sidebar>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:ml-0">
        {/* Alert Bar */}
        {alert && (
          <div
            className={`px-4 py-3 border-b border-border animate-slideUp ${
              alert.type === 'success'
                ? 'bg-green-900/20 border-green-900/50 text-green-100'
                : alert.type === 'error'
                  ? 'bg-red-900/20 border-red-900/50 text-red-100'
                  : 'bg-blue-900/20 border-blue-900/50 text-blue-100'
            }`}
          >
            <p className="text-sm font-medium">{alert.message}</p>
          </div>
        )}

        {/* Chat Area */}
        {activeHistory ? (
          <ChatArea
            messages={activeHistory.messages}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <button
              onClick={handleNewChat}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all"
            >
              Start New Chat
            </button>
          </div>
        )}
      </main>
    </div>
  )
}

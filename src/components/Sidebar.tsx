'use client'

import React, { useState } from 'react'
import { FiMenu, FiX, FiPlus } from 'react-icons/fi'
import { ChatHistory } from '@/lib/types'
import HistoryItem from './HistoryItem'

interface SidebarProps {
  histories: ChatHistory[]
  activeHistory: ChatHistory | null
  onSelectHistory: (history: ChatHistory) => void
  onNewChat: () => void
  onDeleteHistory?: (id: string) => void
  children?: React.ReactNode
}

export default function Sidebar({
  histories,
  activeHistory,
  onSelectHistory,
  onNewChat,
  onDeleteHistory,
  children,
}: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-6 left-6 z-50 p-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all"
      >
        {isOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
      </button>

      {/* Sidebar Overlay (mobile) */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 h-screen w-64 bg-background border-r border-border z-40 transform transition-transform lg:transform-none flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-border">
          <button
            onClick={() => {
              onNewChat()
              setIsOpen(false)
            }}
            className="w-full flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-all"
          >
            <FiPlus className="w-5 h-5" />
            New Chat
          </button>
        </div>

        {/* Custom Content (Upload Zone) */}
        {children && (
          <div className="p-4 border-b border-border overflow-y-auto flex-shrink-0">
            {children}
          </div>
        )}

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4">
          {histories.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No chat history yet
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
                Recent Chats
              </p>
              {histories.map((history) => (
                <HistoryItem
                  key={history.id}
                  history={history}
                  isActive={activeHistory?.id === history.id}
                  onClick={() => {
                    onSelectHistory(history)
                    setIsOpen(false)
                  }}
                  onDelete={
                    onDeleteHistory ? () => onDeleteHistory(history.id) : undefined
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border flex-shrink-0">
          <p className="text-xs text-muted-foreground">
            Knowledge Search Agent
          </p>
        </div>
      </aside>
    </>
  )
}

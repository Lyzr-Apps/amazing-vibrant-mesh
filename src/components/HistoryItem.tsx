'use client'

import React from 'react'
import { FiTrash2 } from 'react-icons/fi'
import { ChatHistory } from '@/lib/types'
import { formatDate, truncateText } from '@/lib/utils'

interface HistoryItemProps {
  history: ChatHistory
  isActive?: boolean
  onClick: () => void
  onDelete?: () => void
}

export default function HistoryItem({
  history,
  isActive = false,
  onClick,
  onDelete,
}: HistoryItemProps) {
  const lastMessage = history.messages[history.messages.length - 1]?.content
  const preview = lastMessage ? truncateText(lastMessage, 40) : 'No messages'

  return (
    <div
      className={`p-3 rounded-lg cursor-pointer transition-all group ${
        isActive
          ? 'bg-primary text-primary-foreground'
          : 'hover:bg-card text-foreground'
      }`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium truncate">{history.title}</h4>
          <p
            className={`text-xs mt-1 truncate ${
              isActive ? 'text-primary-foreground/70' : 'text-muted-foreground'
            }`}
          >
            {preview}
          </p>
          <p
            className={`text-xs mt-1 ${
              isActive ? 'text-primary-foreground/60' : 'text-muted-foreground'
            }`}
          >
            {formatDate(history.updatedAt)}
          </p>
        </div>
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-all ${
              isActive
                ? 'hover:bg-primary-foreground/20'
                : 'hover:bg-destructive/20 text-destructive'
            }`}
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}

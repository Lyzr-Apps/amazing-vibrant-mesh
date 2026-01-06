'use client'

import React, { useState } from 'react'
import { FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { Citation } from '@/lib/types'

interface CitationCardProps {
  citations: Citation[]
}

export default function CitationCard({ citations }: CitationCardProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  if (!citations || citations.length === 0) {
    return null
  }

  return (
    <div className="mt-4 space-y-2">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        Sources
      </p>
      <div className="space-y-2">
        {citations.map((citation) => (
          <div
            key={citation.id}
            className="bg-card/50 border border-border rounded-lg overflow-hidden"
          >
            <button
              onClick={() =>
                setExpandedId(expandedId === citation.id ? null : citation.id)
              }
              className="w-full px-3 py-2 flex items-center justify-between hover:bg-card/70 transition-colors"
            >
              <div className="flex-1 text-left">
                <p className="text-sm font-medium line-clamp-1">{citation.source}</p>
                {citation.pageNumber && (
                  <p className="text-xs text-muted-foreground">Page {citation.pageNumber}</p>
                )}
              </div>
              {expandedId === citation.id ? (
                <FiChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0 ml-2" />
              ) : (
                <FiChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0 ml-2" />
              )}
            </button>

            {expandedId === citation.id && citation.excerpt && (
              <div className="px-3 py-2 border-t border-border bg-background/50">
                <p className="text-xs text-muted-foreground leading-relaxed italic">
                  "{citation.excerpt}"
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

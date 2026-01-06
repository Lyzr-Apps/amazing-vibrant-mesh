'use client'

import React, { useState, useRef } from 'react'
import { FiUploadCloud, FiX } from 'react-icons/fi'
import { Document } from '@/lib/types'

interface UploadZoneProps {
  onUpload: (files: File[]) => Promise<void>
  isLoading?: boolean
  documents?: Document[]
  onDocumentDelete?: (id: string) => Promise<void>
}

export default function UploadZone({
  onUpload,
  isLoading = false,
  documents = [],
  onDocumentDelete,
}: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({})
  const [showDocuments, setShowDocuments] = useState(false)

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(e.type === 'dragenter' || e.type === 'dragover')
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)

    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (file) => file.type === 'application/pdf'
    )
    handleFiles(droppedFiles)
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(
      (file) => file.type === 'application/pdf'
    )
    handleFiles(files)
  }

  const handleFiles = (files: File[]) => {
    setSelectedFiles((prev) => [...prev, ...files])
    files.forEach((file) => {
      setUploadProgress((prev) => ({
        ...prev,
        [file.name]: 0,
      }))
    })
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          const updated = { ...prev }
          Object.keys(updated).forEach((key) => {
            if (updated[key] < 90) {
              updated[key] += Math.random() * 30
            }
          })
          return updated
        })
      }, 100)

      await onUpload(selectedFiles)

      clearInterval(progressInterval)

      // Set final progress
      setUploadProgress((prev) => {
        const updated = { ...prev }
        Object.keys(updated).forEach((key) => {
          updated[key] = 100
        })
        return updated
      })

      setTimeout(() => {
        setSelectedFiles([])
        setUploadProgress({})
      }, 500)
    } catch (error) {
      console.error('Upload failed:', error)
    }
  }

  const removeFile = (fileName: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.name !== fileName))
    setUploadProgress((prev) => {
      const updated = { ...prev }
      delete updated[fileName]
      return updated
    })
  }

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
          isDragActive
            ? 'border-primary bg-primary/10'
            : 'border-border hover:border-primary/50'
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf"
          onChange={handleFileInput}
          className="hidden"
        />

        <FiUploadCloud className="w-12 h-12 mx-auto mb-3 text-primary" />
        <h3 className="text-lg font-semibold mb-1">Upload PDFs</h3>
        <p className="text-sm text-muted-foreground">
          Drag and drop your PDFs here or click to browse
        </p>
      </div>

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Selected Files ({selectedFiles.length})</h4>
          <div className="space-y-2">
            {selectedFiles.map((file) => {
              const progress = uploadProgress[file.name] || 0
              return (
                <div key={file.name} className="bg-card p-3 rounded-lg flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <div className="w-full bg-secondary rounded-full h-1.5 mt-1">
                      <div
                        className="bg-primary h-1.5 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  {progress < 100 && (
                    <button
                      onClick={() => removeFile(file.name)}
                      className="p-1 hover:bg-card-foreground/10 rounded"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          <button
            onClick={handleUpload}
            disabled={isLoading || selectedFiles.length === 0}
            className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? 'Uploading...' : 'Upload Files'}
          </button>
        </div>
      )}

      {/* Documents List */}
      <div className="border-t border-border pt-4">
        <button
          onClick={() => setShowDocuments(!showDocuments)}
          className="text-sm font-semibold text-primary hover:underline"
        >
          {showDocuments ? 'Hide' : 'Show'} Uploaded Documents ({documents.length})
        </button>

        {showDocuments && documents.length > 0 && (
          <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
            {documents.map((doc) => (
              <div key={doc.id} className="bg-card p-3 rounded-lg flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{doc.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        doc.status === 'ready'
                          ? 'bg-green-900/30 text-green-200'
                          : doc.status === 'indexing'
                            ? 'bg-blue-900/30 text-blue-200'
                            : 'bg-red-900/30 text-red-200'
                      }`}
                    >
                      {doc.status}
                    </span>
                    {doc.progress !== undefined && doc.status === 'indexing' && (
                      <span className="text-xs text-muted-foreground">{doc.progress}%</span>
                    )}
                  </div>
                </div>
                {onDocumentDelete && (
                  <button
                    onClick={() => onDocumentDelete(doc.id)}
                    className="p-1 hover:bg-destructive/20 rounded text-destructive"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

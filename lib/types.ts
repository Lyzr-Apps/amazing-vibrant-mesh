// Chat and Document Types
export interface ChatMessage {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
  citations?: Citation[]
  suggestedQuestions?: string[]
}

export interface Citation {
  id: string
  source: string
  pageNumber?: number
  excerpt?: string
  confidence?: number
}

export interface Document {
  id: string
  name: string
  size: number
  uploadedAt: Date
  status: 'uploaded' | 'indexing' | 'ready' | 'error'
  progress?: number
}

export interface ChatHistory {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}

export interface APIResponse {
  success: boolean
  message?: string
  error?: string
}

export interface AgentResponse {
  success: boolean
  response?: any
  raw_response?: string
  agent_id?: string
  timestamp?: string
}

export interface UploadResponse extends APIResponse {
  asset_ids?: string[]
  assets?: any[]
  total_files?: number
  successful_uploads?: number
  failed_uploads?: number
}

export interface DocumentsResponse extends APIResponse {
  documents?: Document[]
  total?: number
}

# Knowledge Search Application

A modern Next.js application for searching and querying documents using AI-powered agents. Built with React, TypeScript, Tailwind CSS, and the Lyzr Agent API.

## Project Structure

```
/app/project/
├── app/
│   ├── api/
│   │   ├── agent/route.ts          # Agent inference API (internal)
│   │   ├── chat/route.ts           # Chat endpoint (proxies to agent)
│   │   ├── documents/route.ts      # Document management
│   │   └── upload/route.ts         # File upload to Lyzr
│   ├── page.tsx                    # Main application page
│   ├── layout.tsx                  # Root layout with metadata
│   └── globals.css                 # Global styles with dark theme
├── src/
│   ├── components/
│   │   ├── Sidebar.tsx             # Navigation sidebar with chat history
│   │   ├── ChatArea.tsx            # Chat interface with messages
│   │   ├── UploadZone.tsx          # PDF upload with drag-and-drop
│   │   ├── CitationCard.tsx        # Source citations display
│   │   └── HistoryItem.tsx         # Chat history items
│   └── lib/
│       ├── types.ts                # TypeScript type definitions
│       └── utils.ts                # Helper utilities
├── public/                         # Static assets
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript configuration
├── tailwind.config.cjs             # Tailwind CSS configuration
└── next.config.js                  # Next.js configuration
```

## Features

### Chat Interface
- Real-time conversational AI powered by Lyzr agents
- Message history with timestamps
- User and assistant message differentiation
- Smooth animations and transitions
- Loading states with animated indicators

### Document Management
- Drag-and-drop PDF upload
- Upload progress visualization
- Document list with status indicators
- Delete document functionality
- Integration with Lyzr knowledge base

### Citation & Sources
- Expandable citation cards
- Source document references
- Page numbers and excerpts
- Dynamic citation parsing from agent responses

### Chat Features
- Follow-up question suggestions
- Copy answer functionality
- Chat history persistence
- Multiple conversation threads
- Delete chat history
- Session-based conversation tracking

### Design System
- Dark theme: Deep navy (#0A0F1C) background
- Electric blue (#3B82F6) accents
- Clean white text (#FFFFFF)
- React Icons for UI elements
- Custom animations (fadeIn, slideUp, pulse-glow)
- Responsive layout with mobile-first approach

### State Management
- React hooks (useState, useCallback, useContext)
- Local chat history
- Document tracking
- Loading states
- Alert system (no external toast libraries)

## API Endpoints

### POST /api/chat
Send a query to the Knowledge Search Agent

**Request:**
```json
{
  "message": "Your question here",
  "agent_id": "695d469ddc97770fcb84f7e2",
  "user_id": "optional-user-id",
  "session_id": "optional-session-id",
  "assets": ["asset-id-1", "asset-id-2"]
}
```

**Response:**
```json
{
  "success": true,
  "response": {
    "answer": "...",
    "citations": [...],
    "suggested_questions": [...]
  },
  "timestamp": "2026-01-06T..."
}
```

### POST /api/upload
Upload PDF files to the knowledge base

**Request:**
```
Content-Type: multipart/form-data
files: [File, File, ...]
```

**Response:**
```json
{
  "success": true,
  "asset_ids": ["uuid-1", "uuid-2"],
  "total_files": 2,
  "successful_uploads": 2,
  "failed_uploads": 0
}
```

### GET /api/documents
List all uploaded documents

**Response:**
```json
{
  "success": true,
  "documents": [
    {
      "id": "doc-id",
      "name": "document.pdf",
      "size": 1024,
      "uploadedAt": "2026-01-06T...",
      "status": "ready"
    }
  ],
  "total": 1
}
```

### POST /api/documents
Add a new document to the list

**Request:**
```json
{
  "id": "doc-id",
  "name": "document.pdf",
  "size": 1024,
  "asset_id": "uuid"
}
```

### DELETE /api/documents?id=doc-id
Delete a document from the list

## Component API

### Sidebar
Navigation sidebar with chat history and upload zone

**Props:**
```typescript
{
  histories: ChatHistory[]
  activeHistory: ChatHistory | null
  onSelectHistory: (history: ChatHistory) => void
  onNewChat: () => void
  onDeleteHistory?: (id: string) => void
  children?: React.ReactNode
}
```

### ChatArea
Main chat interface for conversations

**Props:**
```typescript
{
  messages: ChatMessage[]
  isLoading?: boolean
  onSendMessage: (message: string) => Promise<void>
  suggestedQuestions?: string[]
}
```

### UploadZone
PDF upload component with drag-and-drop

**Props:**
```typescript
{
  onUpload: (files: File[]) => Promise<void>
  isLoading?: boolean
  documents?: Document[]
  onDocumentDelete?: (id: string) => Promise<void>
}
```

### CitationCard
Display source citations for answers

**Props:**
```typescript
{
  citations: Citation[]
}
```

### HistoryItem
Individual chat history item

**Props:**
```typescript
{
  history: ChatHistory
  isActive?: boolean
  onClick: () => void
  onDelete?: () => void
}
```

## Type Definitions

### ChatMessage
```typescript
{
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
  citations?: Citation[]
  suggestedQuestions?: string[]
}
```

### Citation
```typescript
{
  id: string
  source: string
  pageNumber?: number
  excerpt?: string
  confidence?: number
}
```

### Document
```typescript
{
  id: string
  name: string
  size: number
  uploadedAt: Date
  status: 'uploaded' | 'indexing' | 'ready' | 'error'
  progress?: number
}
```

### ChatHistory
```typescript
{
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}
```

## Utility Functions

### generateId()
Generate unique IDs for messages and chats

### formatDate(date: Date)
Format dates for display

### formatFileSize(bytes: number)
Convert byte size to readable format

### copyToClipboard(text: string)
Copy text to clipboard with feedback

### parseAgentResponse(response: any)
Parse and extract answer, citations, and suggestions from agent response

### truncateText(text: string, maxLength: number)
Truncate text with ellipsis

## Environment Variables

Create a `.env.local` file with:

```
LYZR_API_KEY=your_api_key_here
```

## Installation & Running

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Access the application at `http://localhost:3333`

## Key Features Implementation

### Document Upload Flow
1. User selects or drags PDF files
2. Files are uploaded to Lyzr via `/api/upload`
3. Asset IDs are received and stored
4. Documents are tracked in local state
5. Agent can reference uploaded documents in queries

### Chat Flow
1. User types a question in the input field
2. Message is sent to `/api/chat` endpoint
3. Chat endpoint forwards to `/api/agent` with agent credentials
4. Agent processes the query and returns structured response
5. Response is parsed to extract answer, citations, and suggestions
6. Message is added to chat history with metadata
7. UI updates with new message and suggestions

### Response Parsing Strategy
1. Try direct JSON parsing
2. Use advanced LLM JSON parser for malformed responses
3. Extract JSON from mixed text content
4. Fall back to plain text if no JSON found
5. Preserve raw response for debugging

## Styling & Theme

### Color Palette
- Background: Deep Navy (#0A0F1C / HSL 221 39% 11%)
- Card: Navy Blue (#1A2438 / HSL 221 33% 16%)
- Primary: Electric Blue (#3B82F6 / HSL 217 91% 60%)
- Text: White (#FFFFFF)
- Muted: Gray (#556B7F / HSL 221 25% 35%)
- Border: Dark Blue (#2A3F5F / HSL 221 33% 25%)

### Animations
- fadeIn: 0.3s opacity transition
- slideUp: 0.3s slide and fade effect
- pulse-glow: Infinite pulse for loading indicators
- Custom scrollbar styling

## Mobile Responsiveness

- **Mobile**: Collapsible sidebar with overlay
- **Tablet**: Responsive layout with better spacing
- **Desktop**: Full sidebar visible with optimized chat width
- Touch-friendly buttons and inputs
- Responsive font sizes and spacing

## No External Dependencies for Notifications

The application uses a state-based alert system instead of external libraries like Sonner or react-hot-toast:

```typescript
const [alert, setAlert] = useState<{
  type: 'success' | 'error' | 'info'
  message: string
} | null>(null)

const showAlert = (type: 'success' | 'error' | 'info', message: string) => {
  setAlert({ type, message })
  setTimeout(() => setAlert(null), 4000)
}
```

Alerts automatically dismiss after 4 seconds.

## Security Considerations

- API keys stored server-side only (never exposed to client)
- File uploads forwarded to Lyzr's secure asset storage
- Session and user IDs tracked for audit
- No authentication required (agent handles OAuth)
- CORS headers configured for security

## Performance Optimizations

- Memoized callbacks with useCallback
- Optimistic UI updates
- Streaming response parsing
- Lazy component loading
- Smooth scrolling with refs
- Efficient re-rendering with proper key usage

## Future Enhancements

- Persistent storage (localStorage or database)
- User authentication and profiles
- Advanced search filters
- Document metadata display
- Conversation export/sharing
- Multi-language support
- Voice input/output
- Real-time collaboration

## Troubleshooting

### Agent API key not configured
Ensure `LYZR_API_KEY` is set in `.env.local`

### Upload fails
Check file is PDF and under size limit

### Chat not responding
Verify agent ID is correct and Lyzr API is accessible

### Styling looks wrong
Clear Next.js cache: `rm -rf .next`

## License

Built with Next.js, TypeScript, Tailwind CSS, and Lyzr Agent API.

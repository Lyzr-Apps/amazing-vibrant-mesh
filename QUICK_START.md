# Quick Start Guide - Knowledge Search Application

## Setup

1. **Install dependencies** (already done)
   ```bash
   npm install
   ```

2. **Configure environment**
   Create `.env.local` with:
   ```
   LYZR_API_KEY=your_api_key_here
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

   Application runs at: `http://localhost:3333`

## File Locations

### Main Files
- **App Logic:** `/app/project/app/page.tsx`
- **Layout:** `/app/project/app/layout.tsx`
- **Styles:** `/app/project/app/globals.css`

### Components (in `/app/project/src/components/`)
- `Sidebar.tsx` - Navigation and chat history
- `ChatArea.tsx` - Chat interface and messages
- `UploadZone.tsx` - PDF upload functionality
- `CitationCard.tsx` - Source citations display
- `HistoryItem.tsx` - Individual history entries

### API Routes (in `/app/project/app/api/`)
- `chat/route.ts` - Chat endpoint
- `documents/route.ts` - Document management
- `upload/route.ts` - PDF upload (already exists)
- `agent/route.ts` - Agent inference (already exists)

### Types & Utilities (in `/app/project/lib/`)
- `types.ts` - TypeScript interfaces
- `utils.ts` - Helper functions

## Key Features

### Upload Documents
1. Click or drag-and-drop PDFs to the upload zone
2. Watch progress bars as files upload
3. Documents appear in the list below

### Ask Questions
1. Type your question in the input field
2. Press Enter or click Send
3. Agent responds with answers and citations

### View Citations
1. Click on citation cards to expand them
2. See source documents and page numbers
3. Read relevant excerpts

### Manage Chat History
1. Chat history appears in the sidebar
2. Click to switch between conversations
3. Delete unwanted chat histories

### Copy Answers
1. Click the "Copy" button on any answer
2. Button changes to "Copied" confirmation
3. Answer text is in your clipboard

## Design System

### Colors
- **Background:** Deep Navy (#0A0F1C)
- **Cards:** Navy Blue (#1A2438)
- **Primary:** Electric Blue (#3B82F6)
- **Text:** White (#FFFFFF)

### Icons (React Icons)
- All UI uses react-icons
- No emojis or external icon libraries

### Animations
- `fadeIn` - 0.3s opacity change
- `slideUp` - 0.3s upward movement
- `pulse-glow` - Loading indicator pulse

## API Endpoints

### Chat
```
POST /api/chat
{
  message: string
  agent_id: "695d469ddc97770fcb84f7e2"
  user_id?: string
  session_id?: string
}
```

### Upload
```
POST /api/upload
Content-Type: multipart/form-data
files: [PDFs]
```

### Documents
```
GET /api/documents
POST /api/documents
DELETE /api/documents?id=doc-id
```

## State Management

All state is managed with React hooks:
- `useState` - Local component state
- `useCallback` - Memoized callbacks
- `useEffect` - Side effects and initialization

Chat history is stored in memory (browser session).

## Customization

### Change Agent ID
Edit `/app/project/app/page.tsx` line 28:
```typescript
const AGENT_ID = 'your-agent-id-here'
```

### Change Colors
Edit `/app/project/app/globals.css` CSS variables:
```css
--primary: 217 91% 60%; /* Electric Blue */
--background: 221 39% 11%; /* Deep Navy */
```

### Change Font Sizes
Edit Tailwind classes in component files (e.g., `text-sm`, `text-lg`)

## Troubleshooting

### Agent API key not configured
- Check `.env.local` has `LYZR_API_KEY` set
- Restart dev server after changing env vars

### Upload fails
- Ensure file is a PDF
- Check file is not corrupted
- Verify API key has upload permissions

### Chat not responding
- Check browser console for errors
- Verify agent ID is correct
- Check network tab for API requests

### Styling looks wrong
- Clear Next.js cache: `rm -rf .next`
- Restart dev server
- Hard refresh browser (Ctrl+Shift+R)

## Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## File Structure Overview

```
/app/project/
├── app/
│   ├── api/
│   │   ├── chat/route.ts          # Chat endpoint
│   │   ├── documents/route.ts     # Doc management
│   │   ├── upload/route.ts        # Upload files
│   │   └── agent/route.ts         # Agent API
│   ├── page.tsx                   # Main app
│   ├── layout.tsx                 # Root layout
│   ├── globals.css                # Global styles
│   └── ... other routes ...
├── src/
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── ChatArea.tsx
│   │   ├── UploadZone.tsx
│   │   ├── CitationCard.tsx
│   │   └── HistoryItem.tsx
│   └── lib/
│       ├── types.ts
│       └── utils.ts
├── lib/ (alternative location)
│   ├── types.ts
│   └── utils.ts
├── package.json
├── tsconfig.json
├── tailwind.config.cjs
└── next.config.js
```

## Component Props

### Sidebar
```typescript
<Sidebar
  histories={ChatHistory[]}
  activeHistory={ChatHistory | null}
  onSelectHistory={(history) => void}
  onNewChat={() => void}
  onDeleteHistory={(id: string) => void}
  children={ReactNode}
/>
```

### ChatArea
```typescript
<ChatArea
  messages={ChatMessage[]}
  isLoading={boolean}
  onSendMessage={(message: string) => Promise<void>}
  suggestedQuestions={string[]}
/>
```

### UploadZone
```typescript
<UploadZone
  onUpload={(files: File[]) => Promise<void>}
  isLoading={boolean}
  documents={Document[]}
  onDocumentDelete={(id: string) => Promise<void>}
/>
```

## Common Tasks

### Add a new component
1. Create file in `src/components/NewComponent.tsx`
2. Export default function
3. Use in `page.tsx` with proper props

### Add a utility function
1. Add to `lib/utils.ts`
2. Export the function
3. Import in components: `import { myFunction } from '@/lib/utils'`

### Add a new API endpoint
1. Create route file: `app/api/myroute/route.ts`
2. Export POST/GET/DELETE as needed
3. Call from client: `fetch('/api/myroute')`

### Update colors
1. Edit `/app/project/app/globals.css`
2. Modify CSS variable values
3. All components automatically update

## Performance Tips

- Components are memoized with useCallback
- Messages use keys for efficient rendering
- Scroll virtualization for long lists
- Optimistic UI updates
- Lazy component loading

## Security

- API keys stored server-side only
- No sensitive data in client code
- File uploads validated on server
- Session tracking for audit
- CORS headers configured

## Support

For detailed documentation, see:
- `KNOWLEDGE_SEARCH_README.md` - Full documentation
- `BUILD_SUMMARY.md` - Build overview
- Component files have inline comments

## Next Steps

1. Start the dev server
2. Upload some test PDFs
3. Ask questions about your documents
4. Explore the chat history
5. Customize colors and agent ID as needed

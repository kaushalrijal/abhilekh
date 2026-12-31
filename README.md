# अभिलेख (Abhilekh) - Intelligent Document Management System

<p align="center">
  <img src="/public/abhilekh.svg" alt="Abhilekh Logo" width="200"/>
</p>

<p align="center">
  <strong>AI-Powered Document Intelligence Platform with Nepali & English OCR</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#api-reference">API</a> •
  <a href="#team">Team</a>
</p>

---

## 🎯 About

**अभिलेख (Abhilekh)** is an intelligent document management system that enables organizations to upload, process, search, and interact with documents using AI-powered technologies. Built for the **Taranga v1.0 Software Hackathon** (January 10-12, 2026, IOE Purwanchal Campus, Dharan).

The platform specializes in:
- **Multilingual OCR** - Extract text from images/PDFs in Nepali and English
- **Semantic Search** - Find documents by meaning, not just keywords
- **AI Chat** - Ask questions about your documents using RAG

---

## ✨ Features

### 📄 Document Processing
- Upload images (JPG, PNG, TIFF, BMP) and PDFs
- Automatic text extraction via OCR (Nepali + English)
- AI-powered document summarization and classification
- Smart text chunking for better search granularity

### 🔍 Semantic Search
- Search by meaning using vector embeddings
- Works in both Nepali and English
- Results ranked by relevance with confidence scores
- Filter by document type and category

### 💬 RAG-Powered Chat
- Chat with your documents
- Select specific documents as context
- AI answers based on document content
- Source citations with confidence scores

### 📊 Dashboard & Analytics
- Document statistics and trends
- Recent activity tracking
- Search query analytics
- Processing status monitoring

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 15+** | React framework with App Router |
| **React 19** | UI library |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Styling |
| **shadcn/ui** | UI component library |
| **Lucide Icons** | Icon library |

### Backend
| Technology | Purpose |
|------------|---------|
| **FastAPI** | Python API framework |
| **Tesseract OCR** | Text extraction (Nepali + English) |
| **LaBSE** | Multilingual embeddings (768 dimensions) |
| **sentence-transformers** | Embedding model framework |

### Database & Storage
| Technology | Purpose |
|------------|---------|
| **PostgreSQL** | Primary database (via Supabase) |
| **Prisma** | ORM and migrations |
| **Pinecone** | Vector database for semantic search |
| **UploadThing** | File upload service |
| **Supabase** | Auth & storage |

### AI/ML
| Technology | Purpose |
|------------|---------|
| **LaBSE** | Multilingual embeddings |
| **HuggingFace** | Document summarization |
| **LangChain** | Text splitting |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           Frontend (Next.js)                        │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │Dashboard│ │ Search  │ │Documents│ │  Chat   │ │ Upload  │       │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘       │
└───────┼───────────┼───────────┼───────────┼───────────┼─────────────┘
        │           │           │           │           │
        ▼           ▼           ▼           ▼           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         API Routes (Next.js)                        │
│  /api/stats  /api/search  /api/documents  /api/chat  /api/upload   │
└───────┬───────────┬───────────┬───────────┬───────────┬─────────────┘
        │           │           │           │           │
        ▼           ▼           ▼           ▼           ▼
┌───────────────────┐     ┌───────────────────┐     ┌─────────────────┐
│   PostgreSQL      │     │   FastAPI Backend │     │   UploadThing   │
│   (Supabase)      │     │   - OCR           │     │   File Storage  │
│   - Documents     │     │   - Embeddings    │     └─────────────────┘
│   - Chunks        │     └─────────┬─────────┘
│   - Profiles      │               │
│   - SearchQueries │               ▼
└───────────────────┘     ┌───────────────────┐
                          │    Pinecone       │
                          │  Vector Database  │
                          │  - Semantic Search│
                          └───────────────────┘
```

### Document Processing Pipeline

```
Upload → OCR → Summarization → Chunking → Embedding → Vector Storage
  │       │         │             │           │            │
  ▼       ▼         ▼             ▼           ▼            ▼
 File   Extract   Generate    Split into   768-dim     Store in
Upload   Text    Summary     400-word     Vectors     Pinecone
         (nep+   & Classify   Chunks      (LaBSE)
          eng)
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.10+
- PostgreSQL (or Supabase account)
- Tesseract OCR with Nepali language pack
- Pinecone account

### 1. Clone & Install

```bash
# Clone the repository
git clone https://github.com/kaushalrijal/abhilekh.git
cd abhilekh

# Install frontend dependencies
npm install

# Setup backend
cd backend
python -m venv env
source env/bin/activate  # Windows: env\Scripts\activate
pip install -r requirements.txt
cd ..
```

### 2. Install Tesseract OCR

**macOS:**
```bash
brew install tesseract tesseract-lang poppler
```

**Ubuntu/Debian:**
```bash
sudo apt-get install tesseract-ocr tesseract-ocr-nep poppler-utils
```

**Verify:**
```bash
tesseract --list-langs  # Should show 'nep' and 'eng'
```

### 3. Configure Environment

Create `.env.local`:

```env
# Pinecone
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=abhilekh

# Backend
BACKEND_API_URL=http://localhost:8000
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:8000

# Database
DATABASE_URL=postgresql://user:password@host:5432/abhilekh

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...

# UploadThing
UPLOADTHING_TOKEN=your_uploadthing_token

# HuggingFace (Summarization & RAG Chat)
HF_API_KEY=your_huggingface_api_key
```

### 4. Setup Database

```bash
npx prisma generate
npx prisma migrate dev
```

### 5. Create Pinecone Index

1. Go to [Pinecone Console](https://app.pinecone.io/)
2. Create index:
   - **Name**: `abhilekh`
   - **Dimensions**: `768` (for LaBSE model)
   - **Metric**: `cosine`

### 6. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
source env/bin/activate
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

**Access:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## 📁 Project Structure

```
├── backend/                 # FastAPI backend
│   ├── app.py              # OCR & Embeddings API
│   └── requirements.txt    # Python dependencies
│
├── prisma/                  # Database
│   ├── schema.prisma       # Database schema
│   └── migrations/         # Migration files
│
├── public/                  # Static assets
│   └── abhilekh.svg        # Logo
│
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── api/            # API routes
│   │   │   ├── chat/       # RAG chat endpoint
│   │   │   ├── documents/  # Document CRUD
│   │   │   ├── search/     # Semantic search
│   │   │   ├── stats/      # Dashboard stats
│   │   │   └── upload/     # File upload
│   │   │
│   │   ├── dashboard/      # Dashboard page
│   │   ├── search/         # Search page
│   │   ├── documents/      # Documents list
│   │   ├── document/[id]/  # Document detail
│   │   ├── chat/           # Chat interface
│   │   ├── upload/         # Upload page
│   │   └── auth/           # Auth pages
│   │
│   ├── components/         # React components
│   │   ├── ui/             # shadcn/ui components
│   │   └── auth/           # Auth components
│   │
│   ├── lib/                # Libraries
│   │   ├── pinecone/       # Pinecone handlers
│   │   ├── supabase/       # Supabase client
│   │   └── prisma.ts       # Prisma client
│   │
│   └── utils/              # Utilities
│       ├── chunk.ts        # Text chunking
│       ├── embeddings.ts   # Embedding generation
│       ├── ocr.ts          # OCR processing
│       └── summarizer.ts   # Document summarization
│
├── .env.local              # Environment variables
├── package.json            # Node dependencies
└── README.md               # This file
```

---

## 📡 API Reference

### Backend API (FastAPI)

#### `POST /ocr`
Extract text from image or PDF using Tesseract OCR.

```bash
curl -X POST "http://localhost:8000/ocr" \
  -F "file=@document.pdf"
```

**Response:**
```json
{
  "text": "Extracted text in Nepali and English..."
}
```

#### `POST /embeddings`
Generate embeddings for text using LaBSE model.

```bash
curl -X POST "http://localhost:8000/embeddings" \
  -H "Content-Type: application/json" \
  -d '{"texts": ["नमस्ते नेपाल", "Hello World"]}'
```

**Response:**
```json
{
  "embeddings": [[0.123, 0.456, ...], [0.789, 0.012, ...]]
}
```

### Frontend API Routes

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/upload` | POST | Upload and process document |
| `/api/search` | POST | Semantic search |
| `/api/documents` | GET | List all documents |
| `/api/documents/[id]` | GET | Get document details |
| `/api/chat` | POST | RAG chat with documents |
| `/api/stats` | GET | Dashboard statistics |

---

## 📊 Database Schema

### Models

- **Profile** - User profiles (synced with Supabase Auth)
- **Document** - Uploaded documents with metadata
- **DocumentChunk** - Text chunks for vector search
- **SearchQuery** - Search analytics

### Document Types
- `DOCUMENT` - General documents
- `IDENTITY` - Identity documents
- `FINANCIAL` - Financial records
- `LEGAL` - Legal documents
- `CONTRACT` - Contracts
- `OTHER` - Miscellaneous

### OCR Status
- `PENDING` - Awaiting processing
- `PROCESSING` - Currently being processed
- `COMPLETED` - Successfully processed
- `FAILED` - Processing failed

---

## 🔧 Development

### Useful Commands

```bash
# Frontend
npm run dev          # Development server
npm run build        # Production build
npm run lint         # Lint code

# Backend
uvicorn app:app --reload  # Dev server with auto-reload

# Database
npx prisma studio    # Open Prisma Studio
npx prisma migrate dev    # Create migration
npx prisma generate  # Generate client
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `PINECONE_API_KEY` | Pinecone API key |
| `PINECONE_INDEX_NAME` | Pinecone index name |
| `BACKEND_API_URL` | Backend URL (server-side) |
| `NEXT_PUBLIC_BACKEND_API_URL` | Backend URL (client-side) |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `UPLOADTHING_TOKEN` | UploadThing API token |
| `HF_API_KEY` | HuggingFace API token for summarization & RAG chat |

---

## 🐛 Troubleshooting

### OCR returns empty text
- Verify Tesseract is installed: `tesseract --version`
- Check Nepali language pack: `tesseract --list-langs`
- Ensure image quality is sufficient

### Embeddings fail
- Check backend is running on port 8000
- First run downloads LaBSE model (~1.8GB)
- Verify `BACKEND_API_URL` in `.env.local`

### Pinecone errors
- Verify API key is correct
- Check index dimension is 768 (for LaBSE)
- Ensure index name matches `.env.local`

### Database issues
- Run `npx prisma generate`
- Check `DATABASE_URL` format
- Run `npx prisma migrate dev`

---

## 👥 Team

**Team SegFault** - Taranga v1.0 Software Hackathon

---

## 📄 License

Built for Taranga v1.0 Software Hackathon (January 10-12, 2026)

---

<p align="center">
  <strong>Built with ❤️ for Taranga v1.0 Software Hackathon</strong><br>
  IOE Purwanchal Campus, Dharan
</p>
  
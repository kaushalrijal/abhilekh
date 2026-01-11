# Abhilekh (DocuSearch) - Project Overview

## 🎯 Project Purpose

**Abhilekh** (also branded as "DocuSearch") is an intelligent document management system built for the **Taranga v1.0 Software Hackathon** (January 10-12, 2026, IOE Purwanchal Campus, Dharan). It's a comprehensive document intelligence platform that enables organizations to upload, process, search, and interact with documents using AI-powered technologies.

## 🌟 Core Features

### 1. **Multilingual OCR (Optical Character Recognition)**
- Extracts text from images and PDFs
- Supports **Nepali** and **English** languages
- Uses Tesseract OCR with Nepali language pack
- Handles handwritten text recognition

### 2. **Semantic Search**
- AI-powered search that understands context and meaning (not just keywords)
- Vector-based similarity search using embeddings
- Supports queries in both Nepali and English
- Returns results ranked by relevance with confidence scores

### 3. **Document Processing Pipeline**
The system processes documents through a sophisticated pipeline:

```
Upload → OCR → Summarization → Chunking → Embedding → Vector Storage
```

**Detailed Flow:**
1. **Upload**: User uploads document (image/PDF) via UploadThing
2. **OCR**: FastAPI backend extracts text using Tesseract (Nepali + English)
3. **Summarization**: HuggingFace LLM summarizes and classifies document
4. **Chunking**: Text split into 400-word chunks for better search granularity
5. **Embedding**: Each chunk converted to 384-dimensional vector embeddings
6. **Storage**: Vectors stored in Pinecone, metadata in PostgreSQL

### 4. **RAG-Powered Chat Interface**
- Chat with documents using Retrieval Augmented Generation (RAG)
- Select specific documents as context
- AI answers questions based on document content
- Shows source citations with confidence scores

### 5. **Document Management**
- Upload and organize documents
- Track processing status (PENDING, PROCESSING, COMPLETED, FAILED)
- Categorize documents (DOCUMENT, IDENTITY, FINANCIAL, LEGAL, CONTRACT, OTHER)
- View document metadata and extracted text
- Search across all documents

## 🏗️ Technical Architecture

### Frontend
- **Framework**: Next.js 15+ (React 19)
- **UI**: shadcn/ui components with Tailwind CSS
- **Styling**: Modern, responsive design with dark mode support
- **State Management**: React hooks and server components
- **Authentication**: Supabase Auth

### Backend
- **API Framework**: FastAPI (Python)
- **OCR Engine**: Tesseract OCR with Nepali language support
- **Embeddings**: Local embedding model (384 dimensions) or OpenAI
- **LLM**: HuggingFace Inference API for summarization

### Database & Storage
- **PostgreSQL**: Document metadata, chunks, user profiles
- **Pinecone**: Vector database for semantic search
- **Supabase Storage**: File storage for uploaded documents
- **UploadThing**: File upload service

### Key Technologies
- **Prisma**: ORM for database management
- **Pinecone**: Vector similarity search
- **Tesseract**: OCR engine
- **HuggingFace**: LLM for document summarization
- **OpenAI**: Optional embeddings provider

## 📊 Data Flow

### Document Upload & Processing
1. User uploads file → UploadThing
2. File stored in Supabase Storage
3. Document record created in PostgreSQL (status: PENDING)
4. Background job triggers:
   - OCR extraction (FastAPI backend)
   - Text summarization (HuggingFace)
   - Text chunking (400 words/chunk)
   - Embedding generation (384-dim vectors)
   - Vector storage in Pinecone
   - Chunk records in PostgreSQL
5. Document status updated to COMPLETED

### Search Flow
1. User enters query (Nepali or English)
2. Query sent to backend for embedding
3. Vector similarity search in Pinecone
4. Top K results returned with scores
5. Results grouped by document
6. Displayed with snippets and metadata

### Chat/RAG Flow
1. User selects documents for context
2. User asks question
3. System:
   - Embeds the question
   - Searches relevant chunks from selected documents
   - Retrieves context chunks
   - Generates answer using RAG (to be implemented)
4. Response shown with source citations

## 🎨 User Interface

### Pages
- **Landing Page**: Hero section, features, how it works
- **Dashboard**: Stats, recent activity, quick actions
- **Search**: Advanced semantic search with filters
- **Documents**: List all documents with metadata
- **Upload**: Drag-and-drop file upload interface
- **Chat**: RAG-powered chat interface (newly added)

### Design System
- Consistent color scheme with CSS variables
- Dark mode support
- Responsive design (mobile, tablet, desktop)
- shadcn/ui component library
- Rubik font family

## 🔐 Security & Authentication
- Supabase authentication
- User-based document access
- Secure file storage
- Role-based access control (prepared for future)

## 📈 Use Cases

1. **Government Organizations**: Manage official documents, search through archives
2. **Educational Institutions**: Organize academic documents, research papers
3. **Businesses**: Document management, contract search, compliance tracking
4. **Legal Firms**: Case document search, legal research
5. **Healthcare**: Medical record management, patient document search

## 🚀 Future Enhancements (Potential)
- Multi-user collaboration
- Document versioning
- Advanced filtering and categorization
- Export and sharing capabilities
- API for third-party integrations
- Mobile app
- Real-time document processing status
- Advanced analytics and insights

## 📝 Project Status

This is a **hackathon project** built during Taranga v1.0 (January 10-12, 2026). The core functionality is implemented:
- ✅ Document upload and processing
- ✅ OCR with Nepali support
- ✅ Semantic search
- ✅ Vector database integration
- ✅ Chat UI (ready for RAG implementation)
- ⏳ RAG chat functionality (to be implemented)

## 🛠️ Development Setup

See `SETUP.md` for detailed setup instructions.

**Quick Start:**
1. Install dependencies: `npm install`
2. Setup backend: `cd backend && pip install -r requirements.txt`
3. Configure environment variables (`.env.local`)
4. Run migrations: `npx prisma migrate dev`
5. Start backend: `uvicorn app:app --reload`
6. Start frontend: `npm run dev`

## 📚 Documentation
- `SETUP.md`: Complete setup guide
- `backend/README.md`: Backend API documentation
- `src/lib/pinecone/README.md`: Pinecone integration guide
- `PROJECT_OVERVIEW.md`: This file

---

**Built with ❤️ for Taranga v1.0 Software Hackathon**

# Quick Setup Guide

This guide will help you set up the DocuSearch application with all required services.

## 📋 Prerequisites

- Node.js 18+ and npm
- Python 3.10+
- PostgreSQL database
- Pinecone account
- Supabase account (for auth)

## 🚀 Setup Steps

### 1. Clone and Install Dependencies

```bash
# Install frontend dependencies
npm install

# Setup backend
cd backend
python -m venv env
source env/bin/activate  # On Windows: env\Scripts\activate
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

Verify installation:
```bash
tesseract --list-langs  # Should show 'nep' and 'eng'
```

### 3. Create Pinecone Index

1. Go to [Pinecone Console](https://app.pinecone.io/)
2. Create a new index:
   - **Name**: `docusearch`
   - **Dimensions**: `384`
   - **Metric**: `cosine`
   - **Cloud/Region**: Choose closest to you

### 4. Configure Environment Variables

Copy the example file:
```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in your credentials:

```env
# Pinecone
PINECONE_API_KEY=pc-xxxxxxxxxxxxx
PINECONE_INDEX_NAME=docusearch

# Backend API
BACKEND_API_URL=http://localhost:8000
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:8000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/docusearch

# Supabase (get from Supabase dashboard)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
```

### 5. Setup Database

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev
```

### 6. Start the Services

**Terminal 1 - Backend (FastAPI):**
```bash
cd backend
source env/bin/activate
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The backend will:
- Download the embedding model on first run (~420MB)
- Start on http://localhost:8000
- Provide API docs at http://localhost:8000/docs

**Terminal 2 - Frontend (Next.js):**
```bash
npm run dev
```

The frontend will start on http://localhost:3000

## 🧪 Test the Setup

### Test Backend APIs

**Test OCR:**
```bash
curl -X POST "http://localhost:8000/ocr" \
  -F "file=@/path/to/image.jpg"
```

**Test Embeddings:**
```bash
curl -X POST "http://localhost:8000/embeddings" \
  -H "Content-Type: application/json" \
  -d '{"texts": ["नमस्ते", "hello world"]}'
```

### Test Pinecone Connection

Create a test file `test-pinecone.ts`:
```typescript
import { getIndexStats } from "@/lib/pinecone/handler";

async function test() {
  const stats = await getIndexStats();
  console.log("Pinecone connected:", stats);
}

test();
```

Run: `npx tsx test-pinecone.ts`

## 📁 Project Structure

```
├── backend/               # FastAPI backend
│   ├── app.py            # OCR & Embeddings API
│   └── env/              # Python virtual environment
├── prisma/               # Database schema
│   └── schema.prisma
├── src/
│   ├── app/              # Next.js pages
│   ├── components/       # React components
│   ├── lib/
│   │   └── pinecone/     # Pinecone handlers
│   └── utils/            # Utilities (OCR, embeddings, chunking)
└── .env.local            # Environment variables
```

## 🔄 Complete Document Upload Flow

1. User uploads file (image/PDF) via UI
2. Frontend sends file to backend `/ocr` endpoint
3. Backend extracts text using Tesseract (Nepali + English)
4. Text is chunked into 400-word segments
5. Each chunk is sent to backend `/embeddings` endpoint
6. Embeddings (384-dim vectors) are returned
7. Vectors are stored in Pinecone with metadata
8. Document and chunk records are saved in PostgreSQL

## 🔍 Search Flow

1. User enters search query (Nepali or English)
2. Query is sent to backend `/embeddings` endpoint
3. Query embedding is generated
4. Pinecone performs similarity search
5. Top K similar chunks are returned with scores
6. Results are grouped by document and displayed

## 🛠️ Useful Commands

**Database:**
```bash
npx prisma studio              # Open Prisma Studio
npx prisma migrate dev         # Create & apply migration
npx prisma generate            # Generate Prisma client
```

**Backend:**
```bash
cd backend
python app.py                  # Run backend directly
uvicorn app:app --reload       # Run with auto-reload
```

**Frontend:**
```bash
npm run dev                    # Development server
npm run build                  # Production build
npm run start                  # Run production build
```

## 📊 Monitor Services

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Backend API Docs: http://localhost:8000/docs
- Prisma Studio: `npx prisma studio`
- Pinecone Console: https://app.pinecone.io/

## 🐛 Troubleshooting

### Backend won't start
- Ensure Python 3.10+ is installed
- Check virtual environment is activated
- Install Tesseract and verify with `tesseract --version`

### Frontend build errors
- Run `npm install` again
- Run `npx prisma generate`
- Check `.env.local` file exists

### Embeddings fail
- Backend must be running on port 8000
- Check `BACKEND_API_URL` in `.env.local`
- First run downloads model (~420MB), be patient

### Pinecone errors
- Verify API key is correct
- Check index name matches `.env.local`
- Ensure index dimension is 384

### OCR returns empty text
- Verify image has readable text
- Check Tesseract Nepali language pack: `tesseract --list-langs`
- Try with a high-quality image

## 🎯 Next Steps

1. ✅ Setup complete - all services running
2. Create a test user via Supabase auth
3. Upload a test document (image/PDF)
4. Search for content in the document
5. View results and verify semantic search works

## 📚 Documentation

- [Pinecone Handlers README](./src/lib/pinecone/README.md)
- [Backend API README](./backend/README.md)
- [Pinecone Examples](./src/lib/pinecone/examples.ts)

## 🚀 Ready to Go!

Your DocuSearch application is now configured and ready to use. Visit http://localhost:3000 to start uploading and searching documents!

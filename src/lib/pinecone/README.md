# Pinecone Vector Database Integration

This folder contains the complete Pinecone vector database integration for the DocuSearch document management system.

## 📋 Overview

The Pinecone integration enables semantic search across documents by:
1. Storing document chunk embeddings in Pinecone vector database
2. Performing similarity searches using vector embeddings
3. Filtering results by user, department, document type, etc.

## 🏗️ Architecture

```
Document Upload Flow:
┌─────────────┐
│ Upload File │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Run OCR     │ (backend/app.py)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Chunk Text  │ (utils/chunk.ts - 400 words per chunk)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Generate    │ (utils/embeddings.ts - OpenAI or local backend)
│ Embeddings  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Store in    │ (lib/pinecone/handler.ts)
│ Pinecone    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Store       │ (Prisma - Document & DocumentChunk models)
│ Metadata    │
└─────────────┘

Search Flow:
┌─────────────┐
│ User Query  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Embed Query │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Search      │ (lib/pinecone/handler.ts)
│ Pinecone    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Return      │ (Grouped by document)
│ Results     │
└─────────────┘
```

## 📁 Files

### Core Files

- **`client.ts`** - Pinecone client initialization
- **`handler.ts`** - Main handler with all Pinecone operations
- **`examples.ts`** - Usage examples and patterns

### Related Files

- **`src/utils/vectorDb.ts`** - Wrapper for storing vectors (called from documentProcessor)
- **`src/utils/embeddings.ts`** - Embedding generation (OpenAI or local backend)
- **`src/utils/chunk.ts`** - Text chunking (400 words per chunk)
- **`src/utils/ocr.ts`** - OCR processing
- **`src/utils/documentProcessor.ts`** - Main document processing pipeline

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

Required packages (already in package.json):
- `@pinecone-database/pinecone` - Pinecone SDK
- `uuid` - For generating vector IDs
- `openai` - For embeddings (if using OpenAI)

### 2. Configure Environment Variables

Create `.env.local`:

```env
# Pinecone Configuration (Required)
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=your_index_name

# Backend API Configuration (Required)
# This is used for both OCR and embeddings
BACKEND_API_URL=http://localhost:8000
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:8000

# Database
DATABASE_URL=your_postgres_connection_string
```

**Note:** The backend provides both OCR and embeddings using:
- **OCR**: Tesseract with Nepali + English support
- **Embeddings**: `paraphrase-multilingual-MiniLM-L12-v2` (384 dimensions)

### 3. Create Pinecone Index

Go to [Pinecone Console](https://app.pinecone.io/) and create an index with:

- Name: `docusearch` (or your choice)
- Dimensions: `384` (for paraphrase-multilingual-MiniLM-L12-v2)
- Metric: `cosine`
- Cloud: Your choice

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Run Database Migrations

```bash
npx prisma migrate dev
```

### 6. Start Backend (for OCR and embeddings)

```bash
cd backend
source env/bin/activate
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

## 📚 API Reference

### Document Operations

#### `upsertDocumentChunk(id, embedding, metadata)`
Store a single document chunk vector in Pinecone.

```typescript
await upsertDocumentChunk(
  "vector-uuid",
  embedding,
  {
    documentId: "doc-uuid",
    chunkIndex: 0,
    text: "Document text...",
    uploadedById: "user-uuid",
    fileName: "report.pdf",
    fileType: "pdf",
    department: "Finance",
    documentType: "Invoice"
  }
);
```

#### `batchUpsertDocumentChunks(vectors)`
Efficiently store multiple chunks at once (recommended for documents with many chunks).

```typescript
const vectors = chunks.map((chunk, i) => ({
  id: `doc-uuid_chunk_${i}`,
  values: embeddings[i],
  metadata: { documentId, chunkIndex: i, text: chunk, ... }
}));

await batchUpsertDocumentChunks(vectors);
```

### Search Operations

#### `searchDocumentChunks(queryEmbedding, topK, filter, includeMetadata)`
Main search function with optional filters.

```typescript
const results = await searchDocumentChunks(
  queryEmbedding,
  10,
  { uploadedById: "user-uuid", department: "Finance" }
);
```

#### `searchDocumentChunksByUser(queryEmbedding, uploadedById, topK)`
Search only a specific user's documents.

```typescript
const results = await searchDocumentChunksByUser(queryEmbedding, "user-uuid", 5);
```

#### `searchDocumentChunksByDepartment(queryEmbedding, department, topK)`
Search documents by department.

```typescript
const results = await searchDocumentChunksByDepartment(queryEmbedding, "Finance", 10);
```

#### `searchDocumentChunksByType(queryEmbedding, documentType, topK)`
Search by document type (Invoice, Report, Contract, etc.).

```typescript
const results = await searchDocumentChunksByType(queryEmbedding, "Invoice", 10);
```

### Delete Operations

#### `deleteDocumentChunk(vectorId)`
Delete a single chunk.

```typescript
await deleteDocumentChunk("vector-uuid");
```

#### `deleteDocumentChunks(vectorIds)`
Delete multiple chunks.

```typescript
await deleteDocumentChunks(["vector-1", "vector-2", "vector-3"]);
```

#### `deleteAllDocumentChunks(documentId)`
Delete all chunks for a document (uses metadata filter).

```typescript
await deleteAllDocumentChunks("doc-uuid");
```

#### `deleteAllUserDocumentChunks(uploadedById)`
Delete all chunks for a user (account deletion).

```typescript
await deleteAllUserDocumentChunks("user-uuid");
```

### Update Operations

#### `updateDocumentChunkMetadata(vectorId, metadata)`
Update metadata without changing the embedding.

```typescript
await updateDocumentChunkMetadata("vector-uuid", {
  department: "Sales",
  documentType: "Contract"
});
```

### Utility Operations

#### `getIndexStats()`
Get Pinecone index statistics.

```typescript
const stats = await getIndexStats();
console.log(`Total vectors: ${stats.totalRecordCount}`);
```

#### `listDocumentChunks(documentId)`
List all chunks for a document.

```typescript
const chunks = await listDocumentChunks("doc-uuid");
```

#### `listVectors(filter, limit, paginationToken)`
List vectors with pagination and filtering.

```typescript
const result = await listVectors({ uploadedById: "user-uuid" }, 100);
```

## 🔍 Usage Examples

### Complete Document Upload Flow

```typescript
import { processDocument } from "@/utils/documentProcessor";

// This handles everything: OCR → Chunking → Embedding → Pinecone → Database
await processDocument(documentId, file);
```

### Search with Grouped Results

```typescript
import { embedText } from "@/utils/embeddings";
import { searchDocumentChunks } from "@/lib/pinecone/handler";

// Get query embedding
const queryEmbedding = await embedText("financial report Q4 2025");

// Search (returns top 20 chunks)
const results = await searchDocumentChunks(queryEmbedding, 20);

// Group by document
const grouped = new Map();
results.forEach(result => {
  const docId = result.metadata?.documentId;
  if (!grouped.has(docId)) grouped.set(docId, []);
  grouped.get(docId).push(result);
});

// Display results
for (const [docId, chunks] of grouped) {
  console.log(`Document: ${chunks[0].metadata?.fileName}`);
  console.log(`Relevant chunks: ${chunks.length}`);
  console.log(`Best score: ${chunks[0].score}`);
}
```

### Advanced Filtering

```typescript
// Search user's finance department invoices
const results = await searchDocumentChunks(
  queryEmbedding,
  10,
  {
    uploadedById: "user-uuid",
    department: "Finance",
    documentType: "Invoice"
  }
);
```

### Delete Document Completely

```typescript
import { deleteAllDocumentChunks } from "@/lib/pinecone/handler";
import { prisma } from "@/lib/prisma";

// Delete from Pinecone
await deleteAllDocumentChunks(documentId);

// Delete from database
await prisma.documentChunk.deleteMany({ where: { documentId } });
await prisma.document.delete({ where: { id: documentId } });
```

## 🎯 Metadata Schema

Each vector in Pinecone stores this metadata:

```typescript
interface DocumentChunkMetadata {
  documentId: string;          // UUID of the document
  chunkIndex: number;           // Index of this chunk (0, 1, 2, ...)
  text: string;                 // Full text of this chunk
  uploadedById?: string;        // User who uploaded (for filtering)
  fileName?: string;            // Original filename
  fileType?: string;            // pdf, jpg, png, etc.
  department?: string;          // Finance, HR, Legal, etc.
  documentType?: string;        // Invoice, Report, Contract, etc.
  createdAt?: string;           // ISO timestamp
}
```

## 🧪 Testing

Run the examples:

```typescript
import * as examples from "@/lib/pinecone/examples";

// Test search
await examples.exampleSearchAllDocuments("nepali text query", 5);

// Test user search
await examples.exampleSearchUserDocuments("query", "user-uuid", 5);

// Test stats
await examples.exampleGetStats();
```

## 🔧 Troubleshooting

### "Cannot find module '@pinecone-database/pinecone'"

```bash
npm install @pinecone-database/pinecone
```

### "Property 'document' does not exist on PrismaClient"

```bash
npx prisma generate
```

### Dimension mismatch errors

Make sure your Pinecone index dimension is **384** to match the backend embedding model (`paraphrase-multilingual-MiniLM-L12-v2`).

### Search returns no results

1. Check if vectors are actually uploaded: `await getIndexStats()`
2. Verify embedding model is the same for indexing and search
3. Check filter values match your metadata

## 📊 Performance Tips

1. **Batch Operations**: Use `batchUpsertDocumentChunks` for documents with many chunks
2. **Chunk Size**: 400 words per chunk is optimal for semantic search
3. **Top K**: Request only what you need (10-20 chunks is usually sufficient)
4. **Filters**: Use metadata filters to reduce search space
5. **Caching**: Cache embeddings for common queries

## 🔐 Security

- Never expose `PINECONE_API_KEY` in client-side code
- All Pinecone operations should be server-side only
- Use row-level security in Postgres for additional protection
- Filter by `uploadedById` to ensure users only see their documents

## 📝 Notes

- Vectors in Pinecone are stored with UUID as ID (not documentId)
- The vectorId is stored in `DocumentChunk.vectorId` in Postgres
- Metadata filters use exact matching (use consistent casing)
- Deletions by metadata filter are eventually consistent
- Index statistics may take a few seconds to update

## 🚀 Next Steps

1. Implement the search UI in Next.js
2. Add document upload API route
3. Create document management dashboard
4. Add analytics for search queries
5. Implement document recommendations
6. Add support for more file types

## 📞 Support

- Pinecone Docs: https://docs.pinecone.io/
- Prisma Docs: https://www.prisma.io/docs
- OpenAI Embeddings: https://platform.openai.com/docs/guides/embeddings

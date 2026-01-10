/**
 * Example usage patterns for Pinecone handlers
 * This file demonstrates how to use the handlers in real-world scenarios
 */

import { prisma } from "@/lib/prisma";
import { embedText, embedTexts } from "@/utils/embeddings";
import {
  upsertDocumentChunk,
  batchUpsertDocumentChunks,
  searchDocumentChunks,
  searchDocumentChunksByUser,
  searchDocumentChunksByDepartment,
  searchDocumentChunksByType,
  deleteDocumentChunk,
  deleteAllDocumentChunks,
  deleteAllUserDocumentChunks,
  updateDocumentChunkMetadata,
  listDocumentChunks,
  getIndexStats,
  type DocumentChunkMetadata,
  type VectorData,
} from "./handler";

/**
 * Example 1: Process and store a document with multiple chunks
 * This matches the workflow in documentProcessor.ts
 */
export async function exampleProcessDocument(
  documentId: string,
  uploadedById: string,
  fileName: string,
  fileType: string,
  chunks: string[]
) {
  console.log(`Processing document ${fileName} with ${chunks.length} chunks...`);

  // Generate embeddings for all chunks in batch
  const embeddings = await embedTexts(chunks);

  // Prepare vector data
  const vectors: VectorData[] = chunks.map((chunk, index) => {
    const metadata: DocumentChunkMetadata = {
      documentId,
      chunkIndex: index,
      text: chunk,
      uploadedById,
      fileName,
      fileType,
      createdAt: new Date().toISOString(),
    };

    return {
      id: `${documentId}_chunk_${index}`,
      values: embeddings[index],
      metadata,
    };
  });

  // Batch upsert all chunks to Pinecone
  await batchUpsertDocumentChunks(vectors);

  // Store chunk records in database
  for (let i = 0; i < chunks.length; i++) {
    await prisma.documentChunk.create({
      data: {
        documentId,
        chunkIndex: i,
        text: chunks[i],
        vectorId: vectors[i].id,
      },
    });
  }

  console.log(`Successfully processed ${chunks.length} chunks`);
}

/**
 * Example 2: Semantic search across all documents
 */
export async function exampleSearchAllDocuments(query: string, topK: number = 10) {
  console.log(`Searching for: "${query}"`);

  // Get query embedding
  const queryEmbedding = await embedText(query);

  // Search all documents
  const results = await searchDocumentChunks(queryEmbedding, topK);

  console.log(`Found ${results.length} results:`);
  results.forEach((result, index) => {
    console.log(`\n${index + 1}. Score: ${result.score.toFixed(4)}`);
    console.log(`   File: ${result.metadata?.fileName}`);
    console.log(`   Chunk: ${result.metadata?.chunkIndex}`);
    console.log(`   Text: ${result.metadata?.text?.substring(0, 100)}...`);
  });

  return results;
}

/**
 * Example 3: Search documents for a specific user
 */
export async function exampleSearchUserDocuments(
  query: string,
  uploadedById: string,
  topK: number = 5
) {
  console.log(`Searching user ${uploadedById}'s documents for: "${query}"`);

  const queryEmbedding = await embedText(query);
  const results = await searchDocumentChunksByUser(queryEmbedding, uploadedById, topK);

  console.log(`Found ${results.length} results in user's documents`);
  return results;
}

/**
 * Example 4: Search by department
 */
export async function exampleSearchByDepartment(
  query: string,
  department: string,
  topK: number = 10
) {
  console.log(`Searching ${department} documents for: "${query}"`);

  const queryEmbedding = await embedText(query);
  const results = await searchDocumentChunksByDepartment(queryEmbedding, department, topK);

  console.log(`Found ${results.length} results in ${department} documents`);
  return results;
}

/**
 * Example 5: Search by document type
 */
export async function exampleSearchByType(
  query: string,
  documentType: string,
  topK: number = 10
) {
  console.log(`Searching ${documentType} documents for: "${query}"`);

  const queryEmbedding = await embedText(query);
  const results = await searchDocumentChunksByType(queryEmbedding, documentType, topK);

  console.log(`Found ${results.length} results in ${documentType} documents`);
  return results;
}

/**
 * Example 6: Multi-filter search (user + department + type)
 */
export async function exampleAdvancedSearch(
  query: string,
  filters: {
    uploadedById?: string;
    department?: string;
    documentType?: string;
  },
  topK: number = 10
) {
  console.log(`Advanced search with filters:`, filters);

  const queryEmbedding = await embedText(query);
  const results = await searchDocumentChunks(queryEmbedding, topK, filters);

  console.log(`Found ${results.length} results with filters applied`);
  return results;
}

/**
 * Example 7: Delete a document and all its chunks
 */
export async function exampleDeleteDocument(documentId: string) {
  console.log(`Deleting document ${documentId}...`);

  // Get all chunks to get their vector IDs
  const chunks = await prisma.documentChunk.findMany({
    where: { documentId },
  });

  console.log(`Found ${chunks.length} chunks to delete`);

  // Delete from Pinecone using metadata filter (more efficient)
  await deleteAllDocumentChunks(documentId);

  // Delete from database
  await prisma.documentChunk.deleteMany({
    where: { documentId },
  });

  await prisma.document.delete({
    where: { id: documentId },
  });

  console.log(`Successfully deleted document and ${chunks.length} chunks`);
}

/**
 * Example 8: Delete all documents for a user (account deletion)
 */
export async function exampleDeleteUserAccount(uploadedById: string) {
  console.log(`Deleting all data for user ${uploadedById}...`);

  // Get document count
  const documents = await prisma.document.findMany({
    where: { uploadedById },
    include: { chunks: true },
  });

  const totalChunks = documents.reduce((sum, doc) => sum + doc.chunks.length, 0);

  // Delete all chunks from Pinecone
  await deleteAllUserDocumentChunks(uploadedById);

  // Delete from database
  await prisma.documentChunk.deleteMany({
    where: { document: { uploadedById } },
  });

  await prisma.document.deleteMany({
    where: { uploadedById },
  });

  console.log(
    `Deleted ${documents.length} documents and ${totalChunks} chunks for user ${uploadedById}`
  );
}

/**
 * Example 9: Update document metadata (e.g., change department)
 */
export async function exampleUpdateDocumentMetadata(
  documentId: string,
  updates: Partial<DocumentChunkMetadata>
) {
  console.log(`Updating metadata for document ${documentId}...`);

  // Get all chunks
  const chunks = await prisma.documentChunk.findMany({
    where: { documentId },
  });

  // Update each chunk's metadata in Pinecone
  for (const chunk of chunks) {
    await updateDocumentChunkMetadata(chunk.vectorId, updates);
  }

  console.log(`Updated metadata for ${chunks.length} chunks`);
}

/**
 * Example 10: Get index statistics
 */
export async function exampleGetStats() {
  console.log("Fetching Pinecone index statistics...");

  const stats = await getIndexStats();

  console.log(`Total vectors: ${stats.totalRecordCount}`);
  console.log(`Index dimension: ${stats.dimension}`);
  console.log(`Index fullness: ${stats.indexFullness}`);

  if (stats.namespaces) {
    console.log("Namespaces:", Object.keys(stats.namespaces));
  }

  return stats;
}

/**
 * Example 11: List all chunks for a document
 */
export async function exampleListDocumentChunks(documentId: string) {
  console.log(`Listing all chunks for document ${documentId}...`);

  const vectors = await listDocumentChunks(documentId);

  console.log(`Found ${vectors.length} chunks in Pinecone`);
  vectors.forEach((vector, index) => {
    console.log(`\nChunk ${index}:`);
    console.log(`  Vector ID: ${vector.id}`);
    console.log(`  Chunk Index: ${vector.metadata?.chunkIndex}`);
    console.log(`  Text: ${vector.metadata?.text?.substring(0, 50)}...`);
  });

  return vectors;
}

/**
 * Example 12: Grouped search results by document
 */
export async function exampleGroupedSearch(query: string, topK: number = 20) {
  console.log(`Performing grouped search for: "${query}"`);

  const queryEmbedding = await embedText(query);
  const results = await searchDocumentChunks(queryEmbedding, topK);

  // Group results by document
  const groupedResults = new Map<string, typeof results>();

  results.forEach((result) => {
    const docId = result.metadata?.documentId;
    if (docId) {
      if (!groupedResults.has(docId)) {
        groupedResults.set(docId, []);
      }
      groupedResults.get(docId)!.push(result);
    }
  });

  console.log(`Found chunks from ${groupedResults.size} different documents`);

  // Get document info and display grouped results
  for (const [docId, chunks] of groupedResults.entries()) {
    const doc = await prisma.document.findUnique({
      where: { id: docId },
    });

    console.log(`\n📄 ${doc?.fileName || docId}`);
    console.log(`   ${chunks.length} relevant chunks found`);
    console.log(`   Best match score: ${chunks[0].score.toFixed(4)}`);
  }

  return groupedResults;
}

/**
 * Example 13: Re-index a document (when text changes)
 */
export async function exampleReindexDocument(
  documentId: string,
  newChunks: string[]
) {
  console.log(`Re-indexing document ${documentId}...`);

  // Delete old vectors
  await deleteAllDocumentChunks(documentId);

  // Delete old chunks from database
  await prisma.documentChunk.deleteMany({
    where: { documentId },
  });

  // Get document info
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
  });

  if (!doc) {
    throw new Error("Document not found");
  }

  // Process new chunks
  await exampleProcessDocument(
    documentId,
    doc.uploadedById,
    doc.fileName,
    doc.fileType,
    newChunks
  );

  console.log("Re-indexing complete");
}

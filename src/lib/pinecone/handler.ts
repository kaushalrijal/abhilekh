import { pineconeIndex } from "./client";
import type { RecordMetadata } from "@pinecone-database/pinecone";

/**
 * Interface for document metadata stored alongside vectors in Pinecone
 */
export interface DocumentMetadata extends RecordMetadata {
  documentId: string;
  userId: string;
  fileName: string;
  fileType: string;
  uploadDate: string;
  text: string;
  pageNumber?: number;
  tags?: string[];
}

/**
 * Interface for search results returned from Pinecone
 */
export interface SearchResult {
  id: string;
  score: number;
  metadata?: DocumentMetadata;
}

/**
 * Interface for upsert vector data
 */
export interface VectorData {
  id: string;
  values: number[];
  metadata: DocumentMetadata;
}

/**
 * Upsert a single document vector into Pinecone
 * 
 * @param id - Unique identifier for the vector (typically documentId + pageNumber)
 * @param embedding - Vector embedding array (384 dimensions for multilingual-MiniLM)
 * @param metadata - Document metadata including userId, fileName, text, etc.
 * @returns Promise that resolves when upsert is complete
 * 
 * @example
 * ```ts
 * await upsertDocument(
 *   "doc123_page1",
 *   embeddings[0],
 *   {
 *     documentId: "doc123",
 *     userId: "user456",
 *     fileName: "report.pdf",
 *     fileType: "pdf",
 *     uploadDate: new Date().toISOString(),
 *     text: "Full extracted text from document...",
 *     pageNumber: 1,
 *     tags: ["financial", "quarterly"]
 *   }
 * );
 * ```
 */
export async function upsertDocument(
  id: string,
  embedding: number[],
  metadata: DocumentMetadata
): Promise<void> {
  try {
    await pineconeIndex.upsert([
      {
        id,
        values: embedding,
        metadata,
      },
    ]);
  } catch (error) {
    console.error("Error upserting document to Pinecone:", error);
    throw new Error(`Failed to upsert document: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Upsert multiple document vectors into Pinecone in batch
 * Efficiently handles large document uploads with multiple pages/chunks
 * 
 * @param vectors - Array of vector data with IDs, embeddings, and metadata
 * @param batchSize - Number of vectors to upsert per batch (default: 100)
 * @returns Promise that resolves when all batches are upserted
 * 
 * @example
 * ```ts
 * const vectors = pages.map((page, idx) => ({
 *   id: `doc123_page${idx}`,
 *   values: embeddings[idx],
 *   metadata: {
 *     documentId: "doc123",
 *     userId: "user456",
 *     fileName: "manual.pdf",
 *     fileType: "pdf",
 *     uploadDate: new Date().toISOString(),
 *     text: page.text,
 *     pageNumber: idx + 1
 *   }
 * }));
 * 
 * await batchUpsertDocuments(vectors);
 * ```
 */
export async function batchUpsertDocuments(
  vectors: VectorData[],
  batchSize: number = 100
): Promise<void> {
  try {
    // Process in batches to avoid rate limits
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize);
      await pineconeIndex.upsert(batch);
    }
  } catch (error) {
    console.error("Error batch upserting documents to Pinecone:", error);
    throw new Error(`Failed to batch upsert documents: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Search for similar documents using semantic vector similarity
 * 
 * @param queryEmbedding - Vector embedding of the search query
 * @param topK - Number of top results to return (default: 10)
 * @param filter - Optional metadata filter (e.g., { userId: "user123" })
 * @param includeMetadata - Whether to include metadata in results (default: true)
 * @returns Array of search results with scores and metadata
 * 
 * @example
 * ```ts
 * // Get embedding for search query from backend
 * const queryEmbedding = await getEmbedding("financial report Q4");
 * 
 * // Search documents for specific user
 * const results = await searchDocuments(
 *   queryEmbedding,
 *   5,
 *   { userId: "user456" }
 * );
 * 
 * results.forEach(result => {
 *   console.log(`${result.metadata?.fileName}: ${result.score}`);
 * });
 * ```
 */
export async function searchDocuments(
  queryEmbedding: number[],
  topK: number = 10,
  filter?: Record<string, any>,
  includeMetadata: boolean = true
): Promise<SearchResult[]> {
  try {
    const queryResponse = await pineconeIndex.query({
      vector: queryEmbedding,
      topK,
      filter,
      includeMetadata,
    });

    return queryResponse.matches.map((match) => ({
      id: match.id,
      score: match.score || 0,
      metadata: match.metadata as DocumentMetadata | undefined,
    }));
  } catch (error) {
    console.error("Error searching documents in Pinecone:", error);
    throw new Error(`Failed to search documents: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Search documents with automatic filtering by user ID
 * Convenience method for user-specific searches
 * 
 * @param queryEmbedding - Vector embedding of the search query
 * @param userId - User ID to filter results
 * @param topK - Number of top results to return (default: 10)
 * @returns Array of search results filtered by user
 * 
 * @example
 * ```ts
 * const results = await searchDocumentsByUser(
 *   queryEmbedding,
 *   "user456",
 *   5
 * );
 * ```
 */
export async function searchDocumentsByUser(
  queryEmbedding: number[],
  userId: string,
  topK: number = 10
): Promise<SearchResult[]> {
  return searchDocuments(queryEmbedding, topK, { userId });
}

/**
 * Search documents by tag(s)
 * 
 * @param queryEmbedding - Vector embedding of the search query
 * @param tags - Single tag or array of tags to filter by
 * @param topK - Number of top results to return (default: 10)
 * @returns Array of search results filtered by tags
 * 
 * @example
 * ```ts
 * const results = await searchDocumentsByTag(
 *   queryEmbedding,
 *   ["financial", "quarterly"],
 *   10
 * );
 * ```
 */
export async function searchDocumentsByTag(
  queryEmbedding: number[],
  tags: string | string[],
  topK: number = 10
): Promise<SearchResult[]> {
  const tagArray = Array.isArray(tags) ? tags : [tags];
  return searchDocuments(queryEmbedding, topK, { tags: { $in: tagArray } });
}

/**
 * Delete a single document vector from Pinecone
 * 
 * @param id - ID of the vector to delete
 * @returns Promise that resolves when deletion is complete
 * 
 * @example
 * ```ts
 * await deleteDocument("doc123_page1");
 * ```
 */
export async function deleteDocument(id: string): Promise<void> {
  try {
    await pineconeIndex.deleteOne(id);
  } catch (error) {
    console.error("Error deleting document from Pinecone:", error);
    throw new Error(`Failed to delete document: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Delete multiple document vectors from Pinecone
 * 
 * @param ids - Array of vector IDs to delete
 * @returns Promise that resolves when all deletions are complete
 * 
 * @example
 * ```ts
 * // Delete all pages of a document
 * const pageIds = ["doc123_page1", "doc123_page2", "doc123_page3"];
 * await deleteDocuments(pageIds);
 * ```
 */
export async function deleteDocuments(ids: string[]): Promise<void> {
  try {
    await pineconeIndex.deleteMany(ids);
  } catch (error) {
    console.error("Error deleting documents from Pinecone:", error);
    throw new Error(`Failed to delete documents: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Delete all vectors for a specific document (all pages/chunks)
 * Uses metadata filter to find and delete all vectors for a documentId
 * 
 * @param documentId - Document ID to delete all vectors for
 * @returns Promise that resolves when deletion is complete
 * 
 * @example
 * ```ts
 * await deleteDocumentById("doc123");
 * ```
 */
export async function deleteDocumentById(documentId: string): Promise<void> {
  try {
    await pineconeIndex.deleteMany({
      filter: { documentId },
    });
  } catch (error) {
    console.error("Error deleting document by ID from Pinecone:", error);
    throw new Error(`Failed to delete document by ID: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Delete all vectors for a specific user
 * WARNING: This deletes all document vectors associated with the user
 * 
 * @param userId - User ID to delete all vectors for
 * @returns Promise that resolves when deletion is complete
 * 
 * @example
 * ```ts
 * // When user deletes their account
 * await deleteUserDocuments("user456");
 * ```
 */
export async function deleteUserDocuments(userId: string): Promise<void> {
  try {
    await pineconeIndex.deleteMany({
      filter: { userId },
    });
  } catch (error) {
    console.error("Error deleting user documents from Pinecone:", error);
    throw new Error(`Failed to delete user documents: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Fetch specific vectors by their IDs
 * 
 * @param ids - Array of vector IDs to fetch
 * @returns Promise resolving to record of vectors with their metadata
 * 
 * @example
 * ```ts
 * const vectors = await fetchVectors(["doc123_page1", "doc456_page1"]);
 * console.log(vectors["doc123_page1"].metadata?.fileName);
 * ```
 */
export async function fetchVectors(ids: string[]): Promise<Record<string, any>> {
  try {
    const response = await pineconeIndex.fetch(ids);
    return response.records;
  } catch (error) {
    console.error("Error fetching vectors from Pinecone:", error);
    throw new Error(`Failed to fetch vectors: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Update metadata for an existing vector without changing the embedding
 * 
 * @param id - Vector ID to update
 * @param metadata - New metadata to set (will merge with existing)
 * @returns Promise that resolves when update is complete
 * 
 * @example
 * ```ts
 * await updateDocumentMetadata("doc123_page1", {
 *   tags: ["financial", "quarterly", "reviewed"]
 * });
 * ```
 */
export async function updateDocumentMetadata(
  id: string,
  metadata: Partial<DocumentMetadata>
): Promise<void> {
  try {
    await pineconeIndex.update({
      id,
      metadata,
    });
  } catch (error) {
    console.error("Error updating document metadata in Pinecone:", error);
    throw new Error(`Failed to update document metadata: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Get index statistics including total vector count, dimension, etc.
 * 
 * @returns Promise resolving to index statistics
 * 
 * @example
 * ```ts
 * const stats = await getIndexStats();
 * console.log(`Total documents: ${stats.totalRecordCount}`);
 * console.log(`Index dimension: ${stats.dimension}`);
 * ```
 */
export async function getIndexStats(): Promise<any> {
  try {
    const stats = await pineconeIndex.describeIndexStats();
    return stats;
  } catch (error) {
    console.error("Error getting index stats from Pinecone:", error);
    throw new Error(`Failed to get index stats: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * List vectors with pagination using metadata filter
 * Useful for getting all vectors for a user or document
 * 
 * @param filter - Metadata filter (e.g., { userId: "user123" })
 * @param limit - Maximum number of results to return (default: 100)
 * @param paginationToken - Token for pagination (from previous response)
 * @returns Promise with vectors and pagination token
 * 
 * @example
 * ```ts
 * // Get all user documents with pagination
 * let paginationToken: string | undefined;
 * let allVectors: any[] = [];
 * 
 * do {
 *   const result = await listVectors({ userId: "user456" }, 100, paginationToken);
 *   allVectors = [...allVectors, ...result.vectors];
 *   paginationToken = result.paginationToken;
 * } while (paginationToken);
 * ```
 */
export async function listVectors(
  filter?: Record<string, any>,
  limit: number = 100,
  paginationToken?: string
): Promise<{ vectors: any[]; paginationToken?: string }> {
  try {
    const response = await pineconeIndex.listPaginated({
      limit,
      paginationToken,
      ...(filter && { filter }),
    });

    return {
      vectors: response.vectors || [],
      paginationToken: response.pagination?.next,
    };
  } catch (error) {
    console.error("Error listing vectors from Pinecone:", error);
    throw new Error(`Failed to list vectors: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Helper function to generate a unique vector ID
 * Combines documentId with page/chunk number
 * 
 * @param documentId - Base document identifier
 * @param pageNumber - Page or chunk number (optional)
 * @returns Unique vector ID string
 * 
 * @example
 * ```ts
 * const vectorId = generateVectorId("doc123", 1); // "doc123_page1"
 * const vectorId = generateVectorId("doc123"); // "doc123"
 * ```
 */
export function generateVectorId(documentId: string, pageNumber?: number): string {
  if (pageNumber !== undefined) {
    return `${documentId}_page${pageNumber}`;
  }
  return documentId;
}

/**
 * Helper function to parse vector ID back to document ID and page number
 * 
 * @param vectorId - Vector ID to parse
 * @returns Object with documentId and optional pageNumber
 * 
 * @example
 * ```ts
 * const { documentId, pageNumber } = parseVectorId("doc123_page5");
 * // { documentId: "doc123", pageNumber: 5 }
 * ```
 */
export function parseVectorId(vectorId: string): { documentId: string; pageNumber?: number } {
  const match = vectorId.match(/^(.+)_page(\d+)$/);
  if (match) {
    return {
      documentId: match[1],
      pageNumber: parseInt(match[2], 10),
    };
  }
  return { documentId: vectorId };
}

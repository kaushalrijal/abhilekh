import { index } from "@/utils/embeddings";
import { pineconeIndex } from "./client";
import type { RecordMetadata, RecordMetadataValue } from "@pinecone-database/pinecone";

/**
 * Interface for document chunk metadata stored alongside vectors in Pinecone
 * This matches the structure used in documentProcessor.ts
 * 
 * All fields must be valid RecordMetadataValue types (string, number, boolean, or arrays).
 * Optional fields can be omitted when creating metadata objects.
 * 
 * Note: When passing to Pinecone, undefined values are automatically filtered out.
 * This interface is compatible with RecordMetadata by filtering undefined values at runtime.
 */
export interface DocumentChunkMetadata {
  documentId: string;
  chunkIndex: number;
  text: string;
  uploadedById?: string;
  fileName?: string;
  fileType?: string;
  department?: string;
  documentType?: string;
  createdAt?: string;
}

/**
 * Interface for search results returned from Pinecone
 */
export interface SearchResult {
  id: string;
  score: number;
  metadata?: DocumentChunkMetadata;
}

/**
 * Interface for upsert vector data
 */
export interface VectorData {
  id: string;
  values: number[];
  metadata: DocumentChunkMetadata;
}

/**
 * Upsert a single document chunk vector into Pinecone
 * This is called from documentProcessor.ts for each text chunk
 * 
 * @param id - Unique identifier for the vector (typically a UUID)
 * @param embedding - Vector embedding array (1536 dimensions for text-embedding-3-small)
 * @param metadata - Document chunk metadata including documentId, chunkIndex, text, etc.
 * @returns Promise that resolves when upsert is complete
 * 
 * @example
 * ```ts
 * await upsertDocumentChunk(
 *   vectorId,
 *   embedding,
 *   {
 *     documentId: "doc-uuid",
 *     chunkIndex: 0,
 *     text: "This is the first chunk of text...",
 *     uploadedById: "user-uuid",
 *     fileName: "report.pdf",
 *     fileType: "pdf",
 *     department: "Finance",
 *     documentType: "Report"
 *   }
 * );
 * ```
 */
export async function upsertDocumentChunk(
  id: string,
  embedding: number[],
  metadata: DocumentChunkMetadata
): Promise<void> {
  try {
    // Filter out undefined values to match Pinecone's RecordMetadata type
    const cleanMetadata: RecordMetadata = Object.fromEntries(
      Object.entries(metadata).filter(([ _, value ]) => value !== undefined)
    ) as RecordMetadata;

    await pineconeIndex.upsert([
      {
        id,
        values: embedding,
        metadata: cleanMetadata,
      },
    ]);
  } catch (error) {
    console.error("Error upserting document chunk to Pinecone:", error);
    throw new Error(`Failed to upsert document chunk: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Upsert multiple document chunk vectors into Pinecone in batch
 * Efficiently handles documents with many chunks
 * 
 * @param vectors - Array of vector data with IDs, embeddings, and metadata
 * @param batchSize - Number of vectors to upsert per batch (default: 100)
 * @returns Promise that resolves when all batches are upserted
 * 
 * @example
 * ```ts
 * const vectors = chunks.map((chunk, idx) => ({
 *   id: vectorIds[idx],
 *   values: embeddings[idx],
 *   metadata: {
 *     documentId: "doc-uuid",
 *     chunkIndex: idx,
 *     text: chunk,
 *     uploadedById: "user-uuid",
 *     fileName: "manual.pdf",
 *     fileType: "pdf"
 *   }
 * }));
 * 
 * await batchUpsertDocumentChunks(vectors);
 * ```
 */
export async function batchUpsertDocumentChunks(
  vectors: VectorData[],
  batchSize: number = 100
): Promise<void> {
  try {
    // Process in batches to avoid rate limits
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize).map((vector) => ({
        ...vector,
        // Filter out undefined values from metadata
        metadata: Object.fromEntries(
          Object.entries(vector.metadata).filter(([ _, value ]) => value !== undefined)
        ) as RecordMetadata,
      }));
      await pineconeIndex.upsert(batch);
    }
  } catch (error) {
    console.error("Error batch upserting document chunks to Pinecone:", error);
    throw new Error(`Failed to batch upsert document chunks: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Search for similar document chunks using semantic vector similarity
 * This is the main search function used for finding relevant documents
 * 
 * @param queryEmbedding - Vector embedding of the search query
 * @param topK - Number of top results to return (default: 10)
 * @param filter - Optional metadata filter (e.g., { uploadedById: "user-uuid", department: "Finance" })
 * @param includeMetadata - Whether to include metadata in results (default: true)
 * @returns Array of search results with scores and metadata
 * 
 * @example
 * ```ts
 * // Get embedding for search query
 * const queryEmbedding = await embedText("financial report Q4");
 * 
 * // Search document chunks for specific user and department
 * const results = await searchDocumentChunks(
 *   queryEmbedding,
 *   5,
 *   { uploadedById: "user-uuid", department: "Finance" }
 * );
 * 
 * results.forEach(result => {
 *   console.log(`${result.metadata?.fileName} (chunk ${result.metadata?.chunkIndex}): ${result.score}`);
 *   console.log(`Text: ${result.metadata?.text}`);
 * });
 * ```
 */
export async function searchDocumentChunks(
  queryEmbedding: number[],
  topK: number = 10,
  filter?: Record<string, any>,
  includeMetadata: boolean = true
): Promise<SearchResult[]> {
  try {
    // Only include filter if it has at least one key-value pair
    const hasFilter = filter && Object.keys(filter).length > 0;
    
    const queryResponse = await index.query({
      vector: queryEmbedding,
      topK,
      ...(hasFilter && { filter }),
      includeMetadata,
    });

    return queryResponse.matches.map((match) => ({
      id: match.id,
      score: match.score || 0,
      metadata: match.metadata as DocumentChunkMetadata | undefined,
    }));
  } catch (error) {
    console.error("Error searching document chunks in Pinecone:", error);
    throw new Error(`Failed to search document chunks: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Search document chunks with automatic filtering by user ID
 * Convenience method for user-specific searches
 * 
 * @param queryEmbedding - Vector embedding of the search query
 * @param uploadedById - User ID to filter results
 * @param topK - Number of top results to return (default: 10)
 * @returns Array of search results filtered by user
 * 
 * @example
 * ```ts
 * const results = await searchDocumentChunksByUser(
 *   queryEmbedding,
 *   "user-uuid",
 *   5
 * );
 * ```
 */
export async function searchDocumentChunksByUser(
  queryEmbedding: number[],
  uploadedById: string,
  topK: number = 10
): Promise<SearchResult[]> {
  return searchDocumentChunks(queryEmbedding, topK, { uploadedById });
}

/**
 * Search document chunks by department
 * 
 * @param queryEmbedding - Vector embedding of the search query
 * @param department - Department to filter by
 * @param topK - Number of top results to return (default: 10)
 * @returns Array of search results filtered by department
 * 
 * @example
 * ```ts
 * const results = await searchDocumentChunksByDepartment(
 *   queryEmbedding,
 *   "Finance",
 *   10
 * );
 * ```
 */
export async function searchDocumentChunksByDepartment(
  queryEmbedding: number[],
  department: string,
  topK: number = 10
): Promise<SearchResult[]> {
  return searchDocumentChunks(queryEmbedding, topK, { department });
}

/**
 * Search document chunks by document type
 * 
 * @param queryEmbedding - Vector embedding of the search query
 * @param documentType - Document type to filter by (e.g., "Invoice", "Report", "Contract")
 * @param topK - Number of top results to return (default: 10)
 * @returns Array of search results filtered by document type
 * 
 * @example
 * ```ts
 * const results = await searchDocumentChunksByType(
 *   queryEmbedding,
 *   "Invoice",
 *   10
 * );
 * ```
 */
export async function searchDocumentChunksByType(
  queryEmbedding: number[],
  documentType: string,
  topK: number = 10
): Promise<SearchResult[]> {
  return searchDocumentChunks(queryEmbedding, topK, { documentType });
}

/**
 * Delete a single document chunk vector from Pinecone
 * 
 * @param vectorId - ID of the vector to delete (stored in DocumentChunk.vectorId)
 * @returns Promise that resolves when deletion is complete
 * 
 * @example
 * ```ts
 * await deleteDocumentChunk("vector-uuid");
 * ```
 */
export async function deleteDocumentChunk(vectorId: string): Promise<void> {
  try {
    await pineconeIndex.deleteOne(vectorId);
  } catch (error) {
    console.error("Error deleting document chunk from Pinecone:", error);
    throw new Error(`Failed to delete document chunk: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Delete multiple document chunk vectors from Pinecone
 * 
 * @param vectorIds - Array of vector IDs to delete
 * @returns Promise that resolves when all deletions are complete
 * 
 * @example
 * ```ts
 * // Delete all chunks of a document
 * const chunks = await prisma.documentChunk.findMany({
 *   where: { documentId: "doc-uuid" }
 * });
 * const vectorIds = chunks.map(c => c.vectorId);
 * await deleteDocumentChunks(vectorIds);
 * ```
 */
export async function deleteDocumentChunks(vectorIds: string[]): Promise<void> {
  try {
    await pineconeIndex.deleteMany(vectorIds);
  } catch (error) {
    console.error("Error deleting document chunks from Pinecone:", error);
    throw new Error(`Failed to delete document chunks: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Delete all chunk vectors for a specific document (all chunks)
 * Uses metadata filter to find and delete all chunks for a documentId
 * 
 * @param documentId - Document ID to delete all chunk vectors for
 * @returns Promise that resolves when deletion is complete
 * 
 * @example
 * ```ts
 * // When deleting a document from the database
 * await deleteAllDocumentChunks("doc-uuid");
 * await prisma.documentChunk.deleteMany({ where: { documentId: "doc-uuid" } });
 * await prisma.document.delete({ where: { id: "doc-uuid" } });
 * ```
 */
export async function deleteAllDocumentChunks(documentId: string): Promise<void> {
  try {
    await pineconeIndex.deleteMany({
      filter: { documentId: { $eq: documentId } },
    });
  } catch (error) {
    console.error("Error deleting all document chunks from Pinecone:", error);
    throw new Error(`Failed to delete all document chunks: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Delete all chunk vectors for a specific user
 * WARNING: This deletes all document chunk vectors uploaded by the user
 * 
 * @param uploadedById - User ID to delete all chunk vectors for
 * @returns Promise that resolves when deletion is complete
 * 
 * @example
 * ```ts
 * // When user deletes their account
 * await deleteAllUserDocumentChunks("user-uuid");
 * ```
 */
export async function deleteAllUserDocumentChunks(uploadedById: string): Promise<void> {
  try {
    await pineconeIndex.deleteMany({
      filter: { uploadedById },
    });
  } catch (error) {
    console.error("Error deleting user document chunks from Pinecone:", error);
    throw new Error(`Failed to delete user document chunks: ${error instanceof Error ? error.message : "Unknown error"}`);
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
 * Update metadata for an existing chunk vector without changing the embedding
 * Useful for updating department, documentType, or other metadata fields
 * 
 * @param vectorId - Vector ID to update
 * @param metadata - New metadata to set (will merge with existing)
 * @returns Promise that resolves when update is complete
 * 
 * @example
 * ```ts
 * await updateDocumentChunkMetadata("vector-uuid", {
 *   department: "Finance",
 *   documentType: "Invoice"
 * });
 * ```
 */
export async function updateDocumentChunkMetadata(
  vectorId: string,
  metadata: Partial<DocumentChunkMetadata>
): Promise<void> {
  try {
    // Filter out undefined values to match Pinecone's RecordMetadata type
    const cleanMetadata: RecordMetadata = Object.fromEntries(
      Object.entries(metadata).filter(([ _, value ]) => value !== undefined)
    ) as RecordMetadata;

    await pineconeIndex.update({
      id: vectorId,
      metadata: cleanMetadata,
    });
  } catch (error) {
    console.error("Error updating document chunk metadata in Pinecone:", error);
    throw new Error(`Failed to update document chunk metadata: ${error instanceof Error ? error.message : "Unknown error"}`);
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
 * Useful for getting all chunk vectors for a user or document
 * 
 * @param filter - Metadata filter (e.g., { uploadedById: "user-uuid", department: "Finance" })
 * @param limit - Maximum number of results to return (default: 100)
 * @param paginationToken - Token for pagination (from previous response)
 * @returns Promise with vectors and pagination token
 * 
 * @example
 * ```ts
 * // Get all user document chunks with pagination
 * let paginationToken: string | undefined;
 * let allVectors: any[] = [];
 * 
 * do {
 *   const result = await listVectors({ uploadedById: "user-uuid" }, 100, paginationToken);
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
 * List all chunk vectors for a specific document with pagination
 * Convenience method for getting all chunks of a document
 * 
 * @param documentId - Document ID to get chunks for
 * @param limit - Maximum number of results per page (default: 100)
 * @returns Array of all chunk vectors for the document
 * 
 * @example
 * ```ts
 * const chunks = await listDocumentChunks("doc-uuid");
 * console.log(`Document has ${chunks.length} chunks`);
 * ```
 */
export async function listDocumentChunks(
  documentId: string,
  limit: number = 100
): Promise<any[]> {
  const allVectors: any[] = [];
  let paginationToken: string | undefined;

  do {
    const result = await listVectors({ documentId }, limit, paginationToken);
    allVectors.push(...result.vectors);
    paginationToken = result.paginationToken;
  } while (paginationToken);

  return allVectors;
}

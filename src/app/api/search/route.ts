/**
 * Search API Route
 * 
 * This route handles semantic document search using Pinecone vector database.
 * It performs the following workflow:
 * 
 * 1. Authenticate user via Supabase
 * 2. Validate search query and parameters
 * 3. Generate embedding vector for the search query
 * 4. Search Pinecone for similar document chunks
 * 5. Group results by document and enrich with database metadata
 * 6. Log search query for analytics
 * 7. Return formatted results
 * 
 * @module SearchRoute
 */

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { createEmbedding } from "@/utils/embeddings";
import { searchDocumentChunks, type SearchResult } from "@/lib/pinecone/handler";
import { NextRequest, NextResponse } from "next/server";

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Request body for search endpoint
 */
interface SearchRequest {
  /** Search query text (required) */
  query: string;
  /** Maximum number of chunks to retrieve (default: 20) */
  topK?: number;
  /** Filter by filetyoe (optional) */
  fileType?: string;
  /** Filter by document type (optional) */
  documentType?: string;
}

/**
 * Chunk information within a document result
 */
interface DocumentChunk {
  /** Index of the chunk within the document */
  chunkIndex: number;
  /** Text content of the chunk */
  text: string;
  /** Similarity score (0-1, higher is better) */
  score: number;
  /** Vector ID in Pinecone */
  vectorId: string;
}

/**
 * Document search result with grouped chunks
 */
interface DocumentSearchResult {
  /** Document ID */
  documentId: string;
  /** Original filename */
  fileName: string;
  /** File type/extension */
  fileType: string;
  /** URL to access the file */
  fileUrl: string;
  /** Department classification (from Pinecone metadata) */
  department: string | null;
  /** Document type classification */
  documentType: string | null;
  /** Document creation timestamp */
  createdAt: string;
  /** Document last update timestamp */
  updatedAt: string;
  /** All matching chunks for this document */
  chunks: DocumentChunk[];
  /** Best (highest) similarity score among chunks */
  bestScore: number;
  /** Number of relevant chunks found */
  relevantChunks: number;
}

/**
 * Successful search response
 */
interface SearchResponse {
  /** Original search query */
  query: string;
  /** Array of document results */
  results: DocumentSearchResult[];
  /** Total number of documents found */
  totalResults: number;
  /** Total number of chunks matched */
  totalChunks: number;
}

/**
 * Error response
 */
interface ErrorResponse {
  error: string;
  details?: string;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Validates the search request body
 * 
 * @param body - Request body to validate
 * @returns Validation error message or null if valid
 */
function validateSearchRequest(body: any): string | null {
  if (!body || typeof body !== "object") {
    return "Invalid request body";
  }

  if (!body.query || typeof body.query !== "string" || body.query.trim().length === 0) {
    return "Query is required and must be a non-empty string";
  }

  if (body.topK !== undefined) {
    if (typeof body.topK !== "number" || body.topK < 1 || body.topK > 100) {
      return "topK must be a number between 1 and 100";
    }
  }

  return null;
}

/**
 * Builds Pinecone metadata filter from request parameters
 * 
 * @param userId - Authenticated user ID (required)
 * @param department - Optional department filter
 * @param documentType - Optional document type filter
 * @returns Pinecone filter object
 */
function buildPineconeFilter(
  userId: string,
  fileType?: string,
  documentType?: string
): Record<string, any> {
  const filter: Record<string, any> = {
    uploadedById: userId,
  };

  if (fileType && typeof fileType === "string") {
    filter.department = fileType;
  }

  if (documentType && typeof documentType === "string") {
    filter.documentType = documentType;
  }

  return filter;
}

/**
 * Groups Pinecone search results by document ID
 * 
 * @param searchResults - Raw search results from Pinecone
 * @returns Map of document ID to grouped chunk data
 */
function groupResultsByDocument(
  searchResults: SearchResult[]
): Map<string, { chunks: DocumentChunk[]; bestScore: number; metadata: any }> {
  const documentMap = new Map<
    string,
    { chunks: DocumentChunk[]; bestScore: number; metadata: any }
  >();

  for (const result of searchResults) {
    const documentId = result.metadata?.documentId;
    if (!documentId || typeof documentId !== "string") {
      // Skip results without valid document ID
      continue;
    }

    if (!documentMap.has(documentId)) {
      documentMap.set(documentId, {
        chunks: [],
        bestScore: result.score || 0,
        metadata: {
          fileName: result.metadata?.fileName,
          fileType: result.metadata?.fileType,
          department: result.metadata?.department,
          documentType: result.metadata?.documentType,
        },
      });
    }

    const documentData = documentMap.get(documentId)!;

    // Update best score if this chunk has a higher score
    if (result.score && result.score > documentData.bestScore) {
      documentData.bestScore = result.score;
    }

    // Add chunk to document
    documentData.chunks.push({
      chunkIndex: result.metadata?.chunkIndex ?? -1,
      text: result.metadata?.text || "",
      score: result.score || 0,
      vectorId: result.id,
    });
  }

  return documentMap;
}

/**
 * Enriches grouped search results with database document metadata
 * 
 * @param documentMap - Map of document IDs to chunk data
 * @param userId - User ID for authorization
 * @returns Array of enriched document search results
 */
async function enrichResultsWithDatabaseMetadata(
  documentMap: Map<string, { chunks: DocumentChunk[]; bestScore: number; metadata: any }>,
  userId: string
): Promise<DocumentSearchResult[]> {
  const documentIds = Array.from(documentMap.keys());

  if (documentIds.length === 0) {
    return [];
  }

  // Fetch document metadata from database
  const documents = await prisma.document.findMany({
    where: {
      id: { in: documentIds },
      uploadedById: userId,
    },
    select: {
      id: true,
      fileName: true,
      fileType: true,
      fileUrl: true,
      documentType: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Combine search results with database metadata
  // Department comes from Pinecone metadata, not database
  const results: DocumentSearchResult[] = documents
    .map((doc) => {
      const searchData = documentMap.get(doc.id);
      if (!searchData) {
        return null;
      }

      return {
        documentId: doc.id,
        fileName: doc.fileName,
        fileType: doc.fileType,
        fileUrl: doc.fileUrl,
        // Department is stored in Pinecone metadata, not database
        department: searchData.metadata.department || null,
        // Convert enum to string for API response
        documentType: doc.documentType ? String(doc.documentType) : null,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
        chunks: searchData.chunks,
        bestScore: searchData.bestScore,
        relevantChunks: searchData.chunks.length,
      };
    })
    .filter((result): result is DocumentSearchResult => result !== null)
    .sort((a, b) => b.bestScore - a.bestScore); // Sort by best score (highest first)

  return results;
}

/**
 * Logs search query to database for analytics
 * Non-blocking: continues even if logging fails
 * 
 * @param userId - User ID who performed the search
 * @param query - Search query text
 * @param resultCount - Number of results returned
 */
async function logSearchQuery(
  userId: string,
  query: string,
  resultCount: number
): Promise<void> {
  try {
    await prisma.searchQuery.create({
      data: {
        profileId: userId,
        queryText: query,
        resultCount,
      },
    });
  } catch (error) {
    // Log error but don't fail the request
    console.warn("[Search] Failed to log search query:", error);
  }
}

// ============================================================================
// Main Route Handler
// ============================================================================

/**
 * POST /api/search
 * 
 * Performs semantic search across user's documents using Pinecone vector database.
 * 
 * @param request - Next.js request object
 * @returns JSON response with search results or error
 * 
 * @example
 * ```ts
 * // Request
 * POST /api/search
 * {
 *   "query": "financial reports from Q4",
 *   "topK": 10,
 *   "department": "Finance",
 *   "documentType": "REPORT"
 * }
 * 
 * // Response
 * {
 *   "query": "financial reports from Q4",
 *   "results": [
 *     {
 *       "documentId": "doc-uuid",
 *       "fileName": "Q4_Report.pdf",
 *       "fileType": "pdf",
 *       "fileUrl": "https://...",
 *       "department": "Finance",
 *       "documentType": "REPORT",
 *       "chunks": [...],
 *       "bestScore": 0.95,
 *       "relevantChunks": 3
 *     }
 *   ],
 *   "totalResults": 1,
 *   "totalChunks": 3
 * }
 * ```
 */
export async function POST(request: NextRequest) {
  try {
    // Step 1: Authenticate user
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json<ErrorResponse>(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Step 2: Parse and validate request body
    let body: SearchRequest;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json<ErrorResponse>(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const validationError = validateSearchRequest(body);
    if (validationError) {
      return NextResponse.json<ErrorResponse>(
        { error: validationError },
        { status: 400 }
      );
    }

    const { query, topK = 20, fileType, documentType } = body;

    // Step 3: Generate embedding for search query
    let queryEmbedding: number[];
    try {
      queryEmbedding = await createEmbedding(query);
    } catch (error) {
      console.error("[Search] Failed to generate embedding:", error);
      return NextResponse.json<ErrorResponse>(
        {
          error: "Failed to generate search embedding",
          details: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 500 }
      );
    }

    // Step 4: Build filter and search Pinecone
    const filter = buildPineconeFilter(user.id, fileType, documentType);
    let searchResults: SearchResult[];
    try {
      searchResults = await searchDocumentChunks(queryEmbedding, topK, filter);
    } catch (error) {
      console.error("[Search] Pinecone search failed:", error);
      return NextResponse.json<ErrorResponse>(
        {
          error: "Search failed",
          details: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 500 }
      );
    }

    // Step 5: Group results by document
    const documentMap = groupResultsByDocument(searchResults);
    console.log(searchResults)

    // Step 6: Enrich with database metadata
    const results = await enrichResultsWithDatabaseMetadata(documentMap, user.id);

    // Step 7: Log search query (non-blocking)
    logSearchQuery(user.id, query, results.length).catch(() => {
      // Already handled in logSearchQuery function
    });

    // Step 8: Return formatted response
    const response: SearchResponse = {
      query,
      results,
      totalResults: results.length,
      totalChunks: searchResults.length,
    };

    return NextResponse.json<SearchResponse>(response);
  } catch (error) {
    // Catch-all for unexpected errors
    console.error("[Search] Unexpected error:", error);
    return NextResponse.json<ErrorResponse>(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

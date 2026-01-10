import { v4 as uuid } from "uuid";
import { upsertDocumentChunk, type DocumentChunkMetadata } from "@/lib/pinecone/handler";

/**
 * Store a document chunk vector in Pinecone
 * Called from documentProcessor.ts for each text chunk
 * 
 * @param vector - The embedding vector array
 * @param metadata - Metadata about the document chunk
 * @returns The generated vector ID (UUID)
 */
export async function storeVector(
  vector: number[],
  metadata: Record<string, any>
): Promise<string> {
  const vectorId = uuid();

  // Upsert the vector to Pinecone with properly typed metadata
  await upsertDocumentChunk(vectorId, vector, metadata as DocumentChunkMetadata);

  return vectorId;
}

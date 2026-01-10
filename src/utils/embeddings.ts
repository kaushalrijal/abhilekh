/**
 * Embedding utilities using the local backend embeddings API
 * 
 * Backend uses sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2
 * - Supports 115+ languages including Nepali and English
 * - Embedding dimension: 384
 * - API endpoint: POST /embeddings
 */

interface EmbeddingResponse {
  embeddings: number[][];
}

/**
 * Get the backend API URL from environment variables
 * Falls back to localhost:8000 if not set
 */
function getBackendApiUrl(): string {
  // Check for server-side env var first, then client-side, then default
  if (typeof process !== 'undefined' && process.env?.BACKEND_API_URL) {
    return process.env.BACKEND_API_URL;
  }
  if (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BACKEND_API_URL) {
    return process.env.NEXT_PUBLIC_BACKEND_API_URL;
  }
  return 'http://localhost:8000';
}

/**
 * Generate embedding for a single text using the backend API
 * Uses paraphrase-multilingual-MiniLM-L12-v2 model (384 dimensions)
 * 
 * @param text - Text to generate embedding for (supports Nepali and English)
 * @returns Embedding vector array (384 dimensions)
 * 
 * @example
 * ```ts
 * const embedding = await embedText("नमस्ते");
 * console.log(embedding.length); // 384
 * ```
 */
export async function embedText(text: string): Promise<number[]> {
  if (!text || typeof text !== 'string') {
    throw new Error('Text must be a non-empty string');
  }

  const apiUrl = getBackendApiUrl();
  
  try {
    const res = await fetch(`${apiUrl}/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        texts: [text],
      }),
    });

    if (!res.ok) {
      let errorMessage = `Embeddings API error: ${res.status}`;
      try {
        const errorBody = await res.json();
        errorMessage = errorBody.detail || errorBody.message || errorMessage;
      } catch {
        // Ignore parse errors
      }
      throw new Error(errorMessage);
    }

    const data: EmbeddingResponse = await res.json();
    
    if (!data.embeddings || !Array.isArray(data.embeddings) || data.embeddings.length === 0) {
      throw new Error('Invalid response format from embeddings API');
    }
    
    return data.embeddings[0];
  } catch (error) {
    console.error('[Embeddings] Error generating embedding:', error);
    throw error instanceof Error ? error : new Error('Failed to generate embedding');
  }
}

/**
 * Generate embeddings for multiple texts in batch
 * More efficient than calling embedText multiple times
 * 
 * @param texts - Array of texts to generate embeddings for
 * @returns Array of embedding vectors (each 384 dimensions)
 * 
 * @example
 * ```ts
 * const embeddings = await embedTexts([
 *   "नमस्ते",
 *   "hello world",
 *   "स्वागत छ"
 * ]);
 * console.log(embeddings.length); // 3
 * console.log(embeddings[0].length); // 384
 * ```
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (!texts || !Array.isArray(texts) || texts.length === 0) {
    throw new Error('Texts must be a non-empty array');
  }

  // Validate all texts are strings
  if (!texts.every(text => typeof text === 'string' && text.length > 0)) {
    throw new Error('All texts must be non-empty strings');
  }

  const apiUrl = getBackendApiUrl();

  try {
    const res = await fetch(`${apiUrl}/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        texts,
      }),
    });

    if (!res.ok) {
      let errorMessage = `Embeddings API error: ${res.status}`;
      try {
        const errorBody = await res.json();
        errorMessage = errorBody.detail || errorBody.message || errorMessage;
      } catch {
        // Ignore parse errors
      }
      throw new Error(errorMessage);
    }

    const data: EmbeddingResponse = await res.json();
    
    if (!data.embeddings || !Array.isArray(data.embeddings) || data.embeddings.length !== texts.length) {
      throw new Error('Invalid response format from embeddings API');
    }
    
    return data.embeddings;
  } catch (error) {
    console.error('[Embeddings] Error generating embeddings:', error);
    throw error instanceof Error ? error : new Error('Failed to generate embeddings');
  }
}
  
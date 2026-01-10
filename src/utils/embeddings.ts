/**
 * Embeddings utility to generate vector embeddings for text using an external API
 */

interface EmbeddingResponse {
    embeddings: number[][];
}

function getEmbeddingsAPIUrl(): string {
    const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
    return `${apiUrl}/embeddings`;
}

export async function embedText(text: string): Promise<number[]> {
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
        throw new Error('Invalid text. Expected non-empty string.');
    }

    const apiUrl = getEmbeddingsAPIUrl();

    console.log(`[Embeddings] Processing text: ${text.length} characters`);

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                    texts: [text]
                }),
        });

        if (!response.ok) {
            let errorMessage = `Embeddings API error: ${response.status}`;
            try {
                const errorBody = await response.json();
                errorMessage = errorBody.detail || errorBody.message || errorMessage;
            } catch {
                // Ignore parse errors
            }
            console.error('[Embeddings] API error:', errorMessage);
            throw new Error(errorMessage);
        }

        const embeddingResponse: EmbeddingResponse = await response.json();
        
        if (!embeddingResponse?.embeddings || !Array.isArray(embeddingResponse.embeddings) || embeddingResponse.embeddings.length === 0) {
            throw new Error('Invalid response format from Embeddings API');
        }

        const embedding = embeddingResponse.embeddings[0];
        
        if (!Array.isArray(embedding) || embedding.length === 0) {
            throw new Error('Invalid embedding format in response');
        }

        console.log(`[Embeddings] Generated ${embedding.length}-dimensional vector`);
        
        return embedding;

    } catch (error) {
        console.error('[Embeddings] Error:', error);
        throw error instanceof Error ? error : new Error('Embedding generation failed');
    }
}
  
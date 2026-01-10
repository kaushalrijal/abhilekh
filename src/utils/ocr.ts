/**
 * OCR utility to extract text from files using the backend OCR API
 * 
 * Backend uses Tesseract OCR with Nepali + English language support
 * - Supports images (JPG, PNG, TIFF, BMP) and PDFs
 * - OCR Mode: --psm 6 (Assume a single uniform block of text)
 * - API endpoint: POST /ocr
 */

interface OCRResponse {
    text: string;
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
 * Extract text from a file using Tesseract OCR via the backend API
 * Supports Nepali and English text in images and PDFs
 * 
 * @param file - File object (image or PDF)
 * @returns Extracted text as string
 * 
 * @example
 * ```ts
 * const file = new File([blob], "document.pdf", { type: "application/pdf" });
 * const text = await runOCR(file);
 * console.log(text); // Extracted Nepali and English text
 * ```
 */
export async function runOCR(file: File): Promise<string> {
    if (!(file instanceof File)) {
        throw new Error('Invalid file type. Expected File object.');
    }

    const apiUrl = getBackendApiUrl();
    const formData = new FormData();
    formData.append('file', file);

    console.log(`[OCR] Processing file: ${file.name}, size: ${file.size} bytes`);

    try {
        const response = await fetch(`${apiUrl}/ocr`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            let errorMessage = `OCR API error: ${response.status}`;
            try {
                const errorBody = await response.json();
                errorMessage = errorBody.detail || errorBody.message || errorMessage;
            } catch {
                // Ignore parse errors
            }
            console.error('[OCR] API error:', errorMessage);
            throw new Error(errorMessage);
        }

        const ocrResponse: OCRResponse = await response.json();
        
        if (!ocrResponse?.text || typeof ocrResponse.text !== 'string') {
            throw new Error('Invalid response format from OCR API');
        }

        const extractedText = ocrResponse.text.trim();
        console.log(`[OCR] Extracted ${extractedText.length} characters from ${file.name}`);
        
        return extractedText;

    } catch (error) {
        console.error('[OCR] Error:', error);
        throw error instanceof Error ? error : new Error('OCR processing failed');
    }
}

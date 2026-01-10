/**
 * OCR utility to extract text from files using an external OCR API
 */

interface OCRResponse {
    text: string;
}

function getOCRAPIUrl(): string {
    const apiUrl = process.env.OCR_API_URL || process.env.NEXT_PUBLIC_OCR_API_URL || 'http://localhost:8000';
    return `${apiUrl}/ocr`;
}

export async function runOCR(file: File): Promise<string> {
    if (!(file instanceof File)) {
        throw new Error('Invalid file type. Expected File object.');
    }

    const apiUrl = getOCRAPIUrl();
    const formData = new FormData();
    formData.append('file', file);

    console.log(`[OCR] Processing file: ${file.name}, size: ${file.size} bytes`);

    try {
        const response = await fetch(apiUrl, {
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

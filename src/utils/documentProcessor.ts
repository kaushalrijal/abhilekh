import { prisma } from "@/lib/prisma"
import { chunkText } from "./chunk"
import { runOCR } from "./ocr"
import { storeParagraph } from "./embeddings"
// import { storeVector } from "./vectorDb"
import type { DocumentChunkMetadata } from "@/lib/pinecone/handler"
import { summarizeOCRText } from "./summarizer"
import { DocumentType } from "generated/prisma/enums"

const DOCUMENT_TYPE = [ "DOCUMENT", "IDENTITY", "FINANCIAL", "LEGAL", "CONTRACT", "OTHER" ];

export async function processDocument(documentId: string, file: File) {
    await prisma.document.update({
        where: { id: documentId },
        data: { ocrStatus: "PROCESSING" }
    })

    try {
        const document = await prisma.document.findUnique({
            where: { id: documentId }
        })

        if (!document) throw new Error("Document not found")

        console.log(`[DocProcessor] Processing document: ${document.fileName}`)

        // Run OCR to extract text
        const ocrText = await runOCR(file)
        console.log(`[DocProcessor] OCR extracted ${ocrText.length} characters`)

        if (!ocrText || ocrText.trim().length === 0) {
            throw new Error("No text extracted from document")
        }

        const llmContent = await summarizeOCRText(ocrText);
        console.log(llmContent)

        const [ summarizedText, rawDocumentType ] = llmContent;
        const documentType = rawDocumentType.trim() in DocumentType ? rawDocumentType.trim() as DocumentType : DocumentType.OTHER

        if (!summarizedText || summarizedText.trim().length === 0) {
            throw new Error("No summary was obtained")
        }

        // Chunk the text
        const chunks = await chunkText(summarizedText)
        console.log(`[DocProcessor] Text split into ${chunks.length} chunks`)

        if (chunks.length === 0) {
            throw new Error("No chunks generated from text")
        }

        // Generate embeddings for all chunks in batch (more efficient)
        console.log(`[DocProcessor] Generating embeddings for ${chunks.length} chunks...`)
        // const vectors = await embedTexts(chunks)
        // console.log(`[DocProcessor] Generated ${vectors.length} embeddings`)

        // Store each chunk with its embedding in Pinecone and database
        for (let i = 0; i < chunks.length; i++) {
            // Prepare metadata for Pinecone
            const metadata: DocumentChunkMetadata = {
                documentId,
                chunkIndex: i,
                text: chunks[ i ],
                uploadedById: document.uploadedById,
                fileName: document.fileName,
                fileType: document.fileType,
                documentType: document.documentType,
                createdAt: document.createdAt.toISOString(),
            }

            // Store vector in Pinecone with full metadata
            await storeParagraph(documentId, chunks[ i ], metadata)

            // Store chunk record in database
            await prisma.documentChunk.create({
                data: {
                    documentId,
                    chunkIndex: i,
                    text: chunks[ i ],
                    vectorId: documentId
                }
            })
        }

        console.log(`[DocProcessor] Successfully stored ${chunks.length} chunks`)

        // Update document status to completed
        await prisma.document.update({
            where: { id: documentId },
            data: {
                ocrStatus: "COMPLETED",
                documentType: documentType,
                ocrText,
                summarizedText: summarizedText
            }
        })

        console.log(`[DocProcessor] Document processing completed: ${document.fileName}`)

    } catch (err) {
        console.error(`[DocProcessor] Error processing document:`, err)

        await prisma.document.update({
            where: { id: documentId },
            data: { ocrStatus: "FAILED" }
        })

        throw err
    }
}

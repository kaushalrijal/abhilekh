import { prisma } from "@/lib/prisma"
import { chunkText } from "./chunk"
import { runOCR } from "./ocr"
import { embedText } from "./embeddings"
import { storeVector } from "./vectorDb"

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

        const ocrText = await runOCR(file)

        const chunks = chunkText(ocrText)

        for (let i = 0; i < chunks.length; i++) {
            const vector = await embedText(chunks[i])
            const vectorId = await storeVector(vector, {
                documentId,
                chunkIndex: i
            })

            await prisma.documentChunk.create({
                data: {
                    documentId,
                    chunkIndex: i,
                    text: chunks[i],
                    vectorId
                }
            })
        }

        await prisma.document.update({
            where: { id: documentId },
            data: {
                ocrStatus: "COMPLETED",
                ocrText
            }
        })
    } catch (err) {
        await prisma.document.update({
            where: { id: documentId },
            data: { ocrStatus: "FAILED" }
        })
        throw err
    }
}

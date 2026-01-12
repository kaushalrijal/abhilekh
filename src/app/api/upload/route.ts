import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import path from "path"
import fs from "fs"
import { v4 as uuid } from "uuid"
import { writeFile } from "fs/promises"
import { prisma } from "@/lib/prisma"
import { processDocument } from "@/utils/documentProcessor"

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export async function POST(req: NextRequest) {
    try {
        const supabase = await createClient()
        const {
            data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
        }

        const formData = await req.formData()
        const file = formData.get("file") as File
        const department = formData.get("department") as string | null
        const documentType = formData.get("documentType") as string | null

        if (!file) {
            return NextResponse.json({ message: "File is required" }, { status: 400 })
        }

        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json({ message: "File size exceeds 10MB limit" }, { status: 400 })
        }

        // Validate file type
        const validTypes = [ "application/pdf", "image/jpeg", "image/jpg", "image/png" ]
        if (!validTypes.includes(file.type)) {
            return NextResponse.json({ message: "Invalid file type. Only PDF, JPG, and PNG are allowed" }, { status: 400 })
        }

        // Save file to public/uploads directory to make it accessible
        const bytes = await file.arrayBuffer()
        const fileId = uuid()
        const buffer = Buffer.from(bytes)
        const uploadDir = path.join(process.cwd(), "public", "uploads")
        const fileName = `${fileId}-${file.name}`
        const filePath = path.join(uploadDir, fileName)

        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true })
        }

        await writeFile(filePath, buffer)
        console.log("Uploaded file to:", filePath)

        // Create document record with relative web-accessible URL
        const document = await prisma.document.create({
            data: {
                fileUrl: `/uploads/${fileName}`,
                fileName: file.name,
                fileType: file.type,
                uploadedById: user.id,
                ocrStatus: "PENDING",
                // documentType: documentType || undefined,
            },
        })

        // Process document asynchronously
        // summarizeOCRText("Hello")
        await processDocument(document.id, file).catch((error) => {
            console.error("Document processing error:", error)
        })

        return NextResponse.json({
            documentId: document.id,
            status: "uploaded",
            message: "Document uploaded successfully and is being processed",
        })
    } catch (error) {
        console.error("Upload error:", error)
        return NextResponse.json({ message: "Failed to upload document" }, { status: 500 })
    }
}
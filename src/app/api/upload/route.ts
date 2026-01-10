import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import { v4 as uuid } from 'uuid'
import { writeFile } from "fs/promises";
import { prisma } from "@/lib/prisma";

//API to create post
export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        // const caption = formData.get("caption") as string;

        const supabase = await createClient();
        console.log("here")
        const {
            data: { user },
        } = await supabase.auth.getUser()
        const userId = user?.id

        console.log("here 1")

        if (!userId)
            return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })

        if (!file) {
            return NextResponse.json({ message: "file is required" }, { status: 400 });
        }

        // if (!caption || typeof caption !== 'string' || caption.trim().length === 0)
        //     return NextResponse.json({ message: "Invalid caption!!" }, { status: 400 });

        // Save file to public/uploads directory
        const bytes = await file.arrayBuffer();
        const fileId = uuid()
        const buffer = Buffer.from(bytes);
        const uploadDir = path.join(process.cwd(), "uploads")
        const filePath = path.join(uploadDir, `${fileId}-${file.name}`)

        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        await writeFile(filePath, buffer)

        const document = await prisma.document.create({
            data: {
                fileUrl: filePath,
                fileName: file.name,
                fileType: file.type,
                uploadedById: userId,
                ocrStatus: "PENDING"
            }
        })

        //OCR run


        //chunk if needed

        //embed the chunks

        //store in vectordb

        //store chunk records in db

        return NextResponse.json({
            documentId: document.id,
            status: "uploaded"
        })
    } catch (error) {
        console.error(error)
        return NextResponse.json(
            { message: "Failed to create post!" },
            { status: 500 }
        );
    }
}
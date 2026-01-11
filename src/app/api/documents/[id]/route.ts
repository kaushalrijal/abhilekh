import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { deleteAllDocumentChunks } from "@/lib/pinecone/handler";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const document = await prisma.document.findUnique({
      where: {
        id: id,
        uploadedById: user.id,
      },
      include: {
        chunks: {
          orderBy: { chunkIndex: "asc" },
        },
      },
    });

    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    return NextResponse.json({ document });
  } catch (error) {
    console.error("Get document error:", error);
    return NextResponse.json(
      { error: "Failed to fetch document" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { department, documentType } = body;

    // Verify ownership
    const existing = await prisma.document.findUnique({
      where: {
        id: id,
        uploadedById: user.id,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    // Update document
    const document = await prisma.document.update({
      where: { id: id },
      data: {
        department: department ?? existing.department,
        documentType: documentType ?? existing.documentType,
      },
    });

    // TODO: Update metadata in Pinecone for all chunks
    // This would require getting all chunk vectorIds and updating them

    return NextResponse.json({ document });
  } catch (error) {
    console.error("Update document error:", error);
    return NextResponse.json(
      { error: "Failed to update document" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify ownership and get document
    const document = await prisma.document.findUnique({
      where: {
        id: id,
        uploadedById: user.id,
      },
    });

    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    // Delete from Pinecone first
    try {
      await deleteAllDocumentChunks(id);
    } catch (error) {
      console.error("Pinecone deletion error:", error);
      // Continue with DB deletion even if Pinecone fails
    }

    // Delete file from UploadThing if it exists
    try {
      if (document.fileUrl && document.fileUrl.includes("utfs.io")) {
        const fileKey = document.fileUrl.split("/").pop();
        if (fileKey) {
            const { UTApi } = await import("uploadthing/server");
            const utapi = new UTApi();
            await utapi.deleteFiles(fileKey);
            console.log("Deleted file from UploadThing:", fileKey);
        }
      }
    } catch (error) {
       console.error("UploadThing deletion error:", error);
    }

    // Delete chunks from database
    await prisma.documentChunk.deleteMany({
      where: { documentId: id },
    });

    // Delete document from database
    await prisma.document.delete({
      where: { id: id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete document error:", error);
    return NextResponse.json(
      { error: "Failed to delete document" },
      { status: 500 }
    );
  }
}

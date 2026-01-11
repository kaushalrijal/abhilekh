import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { embedText } from "@/utils/embeddings";
import { searchDocumentChunks } from "@/lib/pinecone/handler";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { query, topK = 20, department, documentType } = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 }
      );
    }

    // Log search query
    await prisma.searchQuery.create({
      data: {
        organizationId: user.id,
        profileId: user.id,
        queryText: query,
        resultCount: 0,
      },
    }).catch((err) => {
      console.warn('Failed to log search query:', err);
      // Continue with search even if logging fails
    });

    // Generate embedding for search query
    const queryEmbedding = await embedText(query);

    // Build filter for Pinecone
    const filter: any = {
      uploadedById: user.id,
    };

    if (department) filter.department = department;
    if (documentType) filter.documentType = documentType;

    // Search in Pinecone
    const searchResults = await searchDocumentChunks(
      queryEmbedding,
      topK,
      filter
    );

    // Group results by document
    const documentMap = new Map();

    for (const result of searchResults) {
      const docId = result.metadata?.documentId;
      if (!docId) continue;

      if (!documentMap.has(docId)) {
        documentMap.set(docId, {
          documentId: docId,
          chunks: [],
          bestScore: result.score,
          fileName: result.metadata?.fileName,
          fileType: result.metadata?.fileType,
          department: result.metadata?.department,
          documentType: result.metadata?.documentType,
        });
      }

      documentMap.get(docId).chunks.push({
        chunkIndex: result.metadata?.chunkIndex,
        text: result.metadata?.text,
        score: result.score,
        vectorId: result.id,
      });
    }

    // Get document details from database
    const documentIds = Array.from(documentMap.keys());
    const documents = await prisma.document.findMany({
      where: {
        id: { in: documentIds },
        uploadedById: user.id,
      },
      select: {
        id: true,
        fileName: true,
        fileType: true,
        fileUrl: true,
        department: true,
        documentType: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Combine search results with document data
    const results = documents
      .map((doc) => {
        const searchData = documentMap.get(doc.id);
        return {
          ...doc,
          ...searchData,
          relevantChunks: searchData.chunks.length,
        };
      })
      .sort((a, b) => b.bestScore - a.bestScore);

    return NextResponse.json({
      query,
      results,
      totalResults: results.length,
      totalChunks: searchResults.length,
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}

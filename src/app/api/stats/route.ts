import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { getIndexStats } from "@/lib/pinecone/handler";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get document stats
    const [
      totalDocuments,
      recentDocuments,
      processingDocuments,
      completedDocuments,
      failedDocuments,
    ] = await Promise.all([
      prisma.document.count({
        where: { uploadedById: user.id },
      }),
      prisma.document.count({
        where: {
          uploadedById: user.id,
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
          },
        },
      }),
      prisma.document.count({
        where: {
          uploadedById: user.id,
          ocrStatus: "PROCESSING",
        },
      }),
      prisma.document.count({
        where: {
          uploadedById: user.id,
          ocrStatus: "COMPLETED",
        },
      }),
      prisma.document.count({
        where: {
          uploadedById: user.id,
          ocrStatus: "FAILED",
        },
      }),
    ]);

    // Get search stats
    const [ totalSearches, recentSearches ] = await Promise.all([
      prisma.searchQuery.count({
        where: { profileId: user.id },
      }),
      prisma.searchQuery.count({
        where: {
          profileId: user.id,
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
          },
        },
      }),
    ]);

    // Get recent activity
    const recentActivity = await prisma.document.findMany({
      // where: { uploadedById: user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        fileName: true,
        fileType: true,
        ocrStatus: true,
        createdAt: true,
        // department: true,
        documentType: true,
      },
    });

    // Get Pinecone stats
    let pineconeStats;
    try {
      pineconeStats = await getIndexStats();
    } catch (error) {
      console.error("Pinecone stats error:", error);
      pineconeStats = null;
    }

    // Calculate trends (comparing last 7 days to previous 7 days)
    const previousPeriodStart = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const previousPeriodEnd = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const previousDocuments = await prisma.document.count({
      where: {
        uploadedById: user.id,
        createdAt: {
          gte: previousPeriodStart,
          lt: previousPeriodEnd,
        },
      },
    });

    const documentTrend =
      previousDocuments > 0
        ? ((recentDocuments - previousDocuments) / previousDocuments) * 100
        : recentDocuments > 0
          ? 100
          : 0;

    return NextResponse.json({
      documents: {
        total: totalDocuments,
        recent: recentDocuments,
        processing: processingDocuments,
        completed: completedDocuments,
        failed: failedDocuments,
        trend: Math.round(documentTrend),
      },
      searches: {
        total: totalSearches,
        recent: recentSearches,
      },
      recentActivity,
      pinecone: pineconeStats
        ? {
          totalVectors: pineconeStats.totalRecordCount || 0,
          dimension: pineconeStats.dimension || 384,
        }
        : null,
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}

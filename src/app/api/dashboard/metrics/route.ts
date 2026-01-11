import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
    const now = new Date()

    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(now.getDate() - 7)

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(now.getDate() - 30)

    const [
        totalDocuments,
        documentsLast7Days,
        searchesLast30Days,
        avgSearchTime
    ] = await Promise.all([
        prisma.document.count(),

        prisma.document.count({
            where: {
                createdAt: {
                    gte: sevenDaysAgo
                }
            }
        }),

        prisma.searchQuery.count({
            where: {
                createdAt: {
                    gte: thirtyDaysAgo
                }
            }
        }),

        prisma.searchQuery.aggregate({
            _avg: {
                durationMs: true
            },
            where: {
                createdAt: {
                    gte: thirtyDaysAgo
                }
            }
        })
    ])

    return NextResponse.json({
        totalDocuments,
        documentsLast7Days,
        searchesLast30Days,
        averageSearchTimeMs: Math.round(
            avgSearchTime._avg.durationMs ?? 0
        )
    })
}

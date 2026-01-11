import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
    const [ documents, searches ] = await Promise.all([
        prisma.document.findMany({
            take: 10,
            orderBy: { createdAt: "desc" },
            select: {
                fileName: true,
                createdAt: true,
                uploadedBy: {
                    select: { fullName: true }
                }
            }
        }),

        prisma.searchQuery.findMany({
            take: 10,
            orderBy: { createdAt: "desc" },
            select: {
                queryText: true,
                createdAt: true
            }
        })
    ])

    const uploadActivities = documents.map(d => ({
        type: "UPLOAD" as const,
        message: `${d.uploadedBy?.fullName ?? "Someone"} uploaded ${d.fileName}`,
        createdAt: d.createdAt
    }))

    const searchActivities = searches.map(s => ({
        type: "SEARCH" as const,
        message: `Searched for "${s.queryText}"`,
        createdAt: s.createdAt
    }))

    const activity = [ ...uploadActivities, ...searchActivities ]
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 15)

    return NextResponse.json(activity)
}

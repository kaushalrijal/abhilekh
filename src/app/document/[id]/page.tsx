import { Suspense } from "react"
import { DocumentContentWrapper } from "./document-content"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"

// Main entry point - acts as the shell
export default function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
      <DocumentFetcher paramsPromise={params} />
    </Suspense>
  )
}

// Data fetching component - suspended
async function DocumentFetcher({ paramsPromise }: { paramsPromise: Promise<{ id: string }> }) {
  const { id } = await paramsPromise
  
  const document = await prisma.document.findUnique({
    where: { id },
    include: { uploadedBy: true }
  })

  if (!document) {
    notFound()
  }

  // Serialize dates/objects for Client Component
  const serializedDocument = JSON.parse(JSON.stringify(document))

  return <DocumentContentWrapper document={serializedDocument} />
}

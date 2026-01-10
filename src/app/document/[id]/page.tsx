import { Suspense } from "react"
import { DocumentContentWrapper } from "./document-content"

export default function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
      <DocumentContentWrapper params={params} />
    </Suspense>
  )
}

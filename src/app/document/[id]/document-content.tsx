"use client"

import { Header } from "@/components/header"
import { DocumentViewer } from "@/components/document-viewer"
import { DocumentMetadataPanel } from "@/components/document-metadata-panel"
import { ExtractedTextPanel } from "@/components/extracted-text-panel"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface DocumentWithUpload {
  id: string
  uploadedById: string
  summarizedText: string | null
  fileUrl: string
  fileType: string
  fileName: string
  documentType: string
  ocrStatus: string
  ocrText: string | null
  createdAt: string
  updatedAt: string
  uploadedBy: {
    id: string
    fullName: string | null
    email: string | null
    avatarUrl: string | null
    createdAt?: string
    updatedAt?: string
  }
}

export function DocumentContentWrapper({ document }: { document: DocumentWithUpload }) {
  return <DocumentContent document={document} />
}

export function DocumentContent({ document }: { document: DocumentWithUpload }) {
  const metadata = {
    title: document.fileName,
    department: "N/A", // This field doesn't exist in schema, defaulting
    documentType: document.documentType,
    uploadDate: new Date(document.createdAt).toLocaleDateString(),
    uploadedBy: document.uploadedBy.fullName || document.uploadedBy.email || "Unknown",
    fileSize: "Unknown", // Schema doesn't have file size
    fileType: document.fileType,
    documentId: document.id,
    tags: [], // Schema doesn't have tags
    lastModified: new Date(document.updatedAt).toLocaleString(),
  }

  // Extract highlights not supported in current schema, passing empty.
  const highlights: { text: string; reason: string }[] = []

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 lg:px-8 max-w-[1800px] mx-auto">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild className="mb-4">
            <Link href="/search">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Search
            </Link>
          </Button>
          <h1 className="text-3xl font-semibold text-foreground mb-2 text-balance">Document Viewer</h1>
          <p className="text-sm text-muted-foreground">Document ID: {document.id}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main viewer */}
          <div className="lg:col-span-2 space-y-6">
            <DocumentViewer documentUrl={document.fileUrl} documentType={document.fileType} />
            <ExtractedTextPanel extractedText={document.ocrText || document.summarizedText || "No extracted text available."} highlights={highlights} />
          </div>

          {/* Side panel */}
          <aside>
            <DocumentMetadataPanel
              metadata={metadata}
              onDownload={() => {
                window.open(document.fileUrl, '_blank')
              }}
            />
          </aside>
        </div>
      </main>
    </div>
  )
}

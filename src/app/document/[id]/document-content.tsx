"use client"

import { Header } from "@/components/header"
import { DocumentViewer } from "@/components/document-viewer"
import { DocumentMetadataPanel } from "@/components/document-metadata-panel"
import { ExtractedTextPanel } from "@/components/extracted-text-panel"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { use } from "react"

// Mock data for demonstration
const mockDocument = {
  metadata: {
    title: "Annual Budget Report 2025.pdf",
    department: "Finance",
    documentType: "Report",
    uploadDate: "2025-01-05",
    uploadedBy: "John Doe (Finance Manager)",
    fileSize: "2.4 MB",
    fileType: "PDF",
    documentId: "doc-2025-0105-abc123",
    tags: ["budget", "2025", "financial", "annual"],
    lastModified: "2025-01-05 at 2:30 PM",
  },
  extractedText: `ANNUAL BUDGET REPORT 2025

Executive Summary

This comprehensive budget report outlines the financial planning and allocation for fiscal year 2025. The report includes detailed analysis of departmental budgets, projected expenses, and revenue forecasts.

Key Highlights:
- Total Budget: $5,250,000
- Projected Revenue: $5,800,000
- Expected Surplus: $550,000

Department Allocations:
1. Operations: $1,500,000 (28.6%)
2. Human Resources: $800,000 (15.2%)
3. IT & Technology: $1,200,000 (22.9%)
4. Sales & Marketing: $950,000 (18.1%)
5. Administration: $800,000 (15.2%)

Major Initiatives:
- Digital transformation project: $500,000
- Employee training and development: $200,000
- Infrastructure upgrades: $300,000

The budget has been reviewed and approved by the executive committee on January 3, 2025.

Financial Controller: Jane Smith
Date: January 5, 2025`,
  highlights: [
    {
      text: "Total Budget: $5,250,000",
      reason: "Matches your search for budget information and contains key financial figures",
    },
    {
      text: "The budget has been reviewed and approved by the executive committee",
      reason: "Indicates approval status which is relevant to budget approval searches",
    },
  ],
}

export function DocumentContentWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <DocumentContent id={id} />
}

export function DocumentContent({ id }: { id: string }) {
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
          <p className="text-sm text-muted-foreground">Document ID: {id}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main viewer */}
          <div className="lg:col-span-2 space-y-6">
            <DocumentViewer />
            <ExtractedTextPanel extractedText={mockDocument.extractedText} highlights={mockDocument.highlights} />
          </div>

          {/* Side panel */}
          <aside>
            <DocumentMetadataPanel
              metadata={mockDocument.metadata}
              onDownload={() => {
                console.log("[v0] Download clicked for document:", id)
              }}
            />
          </aside>
        </div>
      </main>
    </div>
  )
}

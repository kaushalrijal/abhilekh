"use client"

import { Card } from "@/components/ui/card"
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from "@/components/ui/empty"
import { FileText } from "lucide-react"

interface DocumentViewerProps {
  documentUrl?: string
  documentType?: string
}

export function DocumentViewer({ documentUrl, documentType = "pdf" }: DocumentViewerProps) {
  const isImage = 
    documentType.toLowerCase().includes("image") || 
    ["jpg", "jpeg", "png", "gif", "webp"].includes(documentType.toLowerCase());

  return (
    <Card className="p-0 overflow-hidden h-[calc(100vh-16rem)]">
      {documentUrl ? (
        isImage ? (
           /* eslint-disable-next-line @next/next/no-img-element */
          <img 
            src={documentUrl} 
            alt="Document" 
            className="w-full h-full object-contain bg-muted/20"
          />
        ) : (
          <iframe src={documentUrl} className="w-full h-full border-0" title="Document Viewer" />
        )
      ) : (
        <div className="flex items-center justify-center h-full">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileText />
              </EmptyMedia>
              <EmptyTitle>Document Preview</EmptyTitle>
              <EmptyDescription>The document will be displayed here</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      )}
    </Card>
  )
}

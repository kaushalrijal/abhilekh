"use client"

import { Card } from "@/components/ui/card"
import { Empty } from "@/components/ui/empty"
import { FileText } from "lucide-react"

interface DocumentViewerProps {
  documentUrl?: string
  documentType?: string
}

export function DocumentViewer({ documentUrl, documentType = "pdf" }: DocumentViewerProps) {
  return (
    <Card className="p-0 overflow-hidden h-[calc(100vh-16rem)]">
      {documentUrl ? (
        <iframe src={documentUrl} className="w-full h-full border-0" title="Document Viewer" />
      ) : (
        <div className="flex items-center justify-center h-full">
          <Empty icon={FileText} title="Document Preview" description="The document will be displayed here" />
        </div>
      )}
    </Card>
  )
}

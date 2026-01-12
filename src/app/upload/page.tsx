"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { UploadZone } from "@/components/upload-zone"
import { MetadataForm } from "@/components/metadata-form"
import { FileText, Zap, Shield } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function UploadPage() {
  const [department, setDepartment] = useState("")
  const [documentType, setDocumentType] = useState("")

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-foreground mb-2">Upload Documents</h1>
          <p className="text-muted-foreground">
            Upload scanned documents for OCR processing and semantic search indexing
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-2">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-sm">Smart OCR</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-xs">
                Automatic text extraction from scanned documents and images
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-2">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-sm">Fast Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-xs">Documents are processed and indexed within seconds</CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-2">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-sm">Secure Storage</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-xs">All documents are encrypted and stored securely</CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <UploadZone department={department} documentType={documentType} />
          </div>
          <div>
            <MetadataForm
              department={department}
              documentType={documentType}
              onDepartmentChange={setDepartment}
              onDocumentTypeChange={setDocumentType}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

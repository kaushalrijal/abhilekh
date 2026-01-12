"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Trash2, Loader2, Eye, CheckCircle, XCircle, Clock } from "lucide-react"
import Link from "next/link"

interface Document {
  id: string
  fileName: string
  fileType: string
  fileUrl: string
  ocrStatus: string
  department: string | null
  documentType: string | null
  createdAt: string
  updatedAt: string
  _count: {
    chunks: number
  }
}

export default function DocumentsPage() {
  const [ documents, setDocuments ] = useState<Document[]>([])
  const [ loading, setLoading ] = useState(true)
  const [ deleting, setDeleting ] = useState<string | null>(null)

  useEffect(() => {
    fetchDocuments()
  }, [])

  const fetchDocuments = async () => {
    try {
      const response = await fetch("/api/documents")
      if (response.ok) {
        const data = await response.json()
        setDocuments(data.documents)
      }
    } catch (error) {
      console.error("Failed to fetch documents:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return

    setDeleting(id)
    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setDocuments((docs) => docs.filter((doc) => doc.id !== id))
      }
    } catch (error) {
      console.error("Failed to delete document:", error)
      alert("Failed to delete document")
    } finally {
      setDeleting(null)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <Badge className="bg-green-500/10 text-green-700 dark:text-green-400">
            <CheckCircle className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        )
      case "PROCESSING":
        return (
          <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-400">
            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
            Processing
          </Badge>
        )
      case "FAILED":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        )
      default:
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        )
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container px-4 py-8 lg:px-8 max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            {[ ...Array(5) ].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-foreground mb-2">My Documents</h1>
            <p className="text-muted-foreground">Manage and view all your uploaded documents</p>
          </div>
          <Button asChild>
            <Link href="/upload">Upload New Document</Link>
          </Button>
        </div>

        {documents.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No documents yet</h3>
              <p className="text-muted-foreground mb-6">Upload your first document to get started</p>
              <Button asChild>
                <Link href="/upload">Upload Document</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {documents.map((doc) => (
              <Card key={doc.id}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold truncate">{doc.fileName}</h3>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {doc.department && (
                              <Badge variant="outline" className="text-xs">
                                {doc.department}
                              </Badge>
                            )}
                            {doc.documentType && (
                              <Badge variant="outline" className="text-xs">
                                {doc.documentType}
                              </Badge>
                            )}
                            {getStatusBadge(doc.ocrStatus)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-3">
                        <span>Uploaded: {formatDate(doc.createdAt)}</span>
                        {doc.ocrStatus === "COMPLETED" && (
                          <span>{doc._count.chunks} chunks indexed</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-4">
                        <Button asChild size="sm" variant="outline" title="File stored locally">
                          <Link href={`/document/${doc.id}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline" title="File stored locally">
                          <Link href={doc.fileUrl} target="_blank">
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(doc.id)}
                          disabled={deleting === doc.id}
                        >
                          {deleting === doc.id ? (
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4 mr-1" />
                          )}
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { Upload, File, X, CheckCircle, AlertCircle, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface UploadedFile {
  id: string
  file: File
  status: "pending" | "uploading" | "processing" | "completed" | "error"
  progress: number
  error?: string
  preview?: string
}

interface UploadZoneProps {
  department?: string
  documentType?: string
}

export function UploadZone({ department, documentType }: UploadZoneProps = {}) {
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<UploadedFile | null>(null)

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const createPreview = (file: File): string | undefined => {
    if (file.type.startsWith("image/")) {
      return URL.createObjectURL(file)
    }
    return undefined
  }

  const uploadFile = useCallback(async () => {
    if (!file || file.status !== "pending") return

    const fileToUpload = file.file

    // Update status to uploading
    setFile((prev) => (prev ? { ...prev, status: "uploading" as const, progress: 0 } : null))

    try {
      const formData = new FormData()
      formData.append("file", fileToUpload)
      
      if (department) formData.append("department", department)
      if (documentType) formData.append("documentType", documentType)

      // Simulate upload progress
      setFile((prev) => (prev ? { ...prev, progress: 30 } : null))

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Upload failed" }))
        throw new Error(errorData.message || "Upload failed")
      }

      // Update to processing
      setFile((prev) => (prev ? { ...prev, status: "processing" as const, progress: 60 } : null))

      const result = await response.json()

      // Simulate OCR processing completion
      setTimeout(() => {
        setFile((prev) =>
          prev
            ? {
                ...prev,
                status: "completed" as const,
                progress: 100,
              }
            : null,
        )
      }, 1000)
    } catch (error) {
      setFile((prev) =>
        prev
          ? {
              ...prev,
              status: "error" as const,
              error: error instanceof Error ? error.message : "Upload failed",
            }
          : null,
      )
    }
  }, [file, department, documentType])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (file) => file.type === "application/pdf" || file.type.startsWith("image/"),
    )

    // Only take the first file
    if (droppedFiles.length > 0) {
      const selectedFile = droppedFiles[0]
      // Clean up previous file preview if exists
      if (file?.preview) {
        URL.revokeObjectURL(file.preview)
      }
      setFile({
        id: Math.random().toString(36).substr(2, 9),
        file: selectedFile,
        status: "pending",
        progress: 0,
        preview: createPreview(selectedFile),
      })
    }
  }, [file])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files
    if (!selectedFiles) return

    const validFiles = Array.from(selectedFiles).filter(
      (file) => file.type === "application/pdf" || file.type.startsWith("image/"),
    )

    // Only take the first file
    if (validFiles.length > 0) {
      const selectedFile = validFiles[0]
      // Clean up previous file preview if exists
      if (file?.preview) {
        URL.revokeObjectURL(file.preview)
      }
      setFile({
        id: Math.random().toString(36).substr(2, 9),
        file: selectedFile,
        status: "pending",
        progress: 0,
        preview: createPreview(selectedFile),
      })
    }

    // Reset input
    e.target.value = ""
  }, [file])

  const removeFile = useCallback(() => {
    if (file?.preview) {
      URL.revokeObjectURL(file.preview)
    }
    setFile(null)
  }, [file])

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <Card
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed transition-colors p-0",
          isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-accent/30",
        )}
      >
        <input
          type="file"
          id="file-upload"
          accept=".pdf,image/*"
          onChange={handleFileInput}
          className="sr-only"
          disabled={file !== null && (file.status === "uploading" || file.status === "processing")}
        />
        
        {!file ? (
          <label
            htmlFor="file-upload"
            className="flex min-h-80 cursor-pointer flex-col items-center justify-center p-8 text-center"
          >
            <div
              className={cn(
                "mb-4 flex h-16 w-16 items-center justify-center rounded-full transition-colors",
                isDragging ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground",
              )}
            >
              <Upload className="h-8 w-8" />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-foreground">
              {isDragging ? "Drop file here" : "Upload Document"}
            </h3>
            <p className="mb-4 text-sm text-muted-foreground">Drag and drop a file or click to browse</p>
            <p className="text-xs text-muted-foreground">Supports PDF and image files (JPG, PNG)</p>
            <span className="bg-blue-500 block text-white px-3 py-1 rounded mt-1">Select File</span>
          </label>
        ) : (
          <div className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Preview */}
              <div className="shrink-0">
                {file.preview ? (
                  <div className="relative w-full md:w-48 h-48 rounded-lg overflow-hidden border border-border bg-accent">
                    <img
                      src={file.preview}
                      alt={file.file.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-48 w-full md:w-48 items-center justify-center rounded-lg bg-accent border border-border">
                    <File className="h-16 w-16 text-accent-foreground" />
                  </div>
                )}
              </div>

              {/* File Info and Controls */}
              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate mb-1">{file.file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.file.size / 1024 / 1024).toFixed(2)} MB • {file.file.type || "Unknown type"}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={removeFile}
                      disabled={file.status === "uploading" || file.status === "processing"}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Status */}
                  <div className="mb-4">
                    {file.status === "pending" && (
                      <Badge variant="outline" className="text-xs">
                        Ready to upload
                      </Badge>
                    )}

                    {file.status === "uploading" && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Progress value={file.progress} className="flex-1" />
                          <span className="text-xs text-muted-foreground">{file.progress}%</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          Uploading...
                        </Badge>
                      </div>
                    )}

                    {file.status === "processing" && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Progress value={file.progress} className="flex-1 [&>div]:bg-warning" />
                          <span className="text-xs text-muted-foreground">{file.progress}%</span>
                        </div>
                        <Badge variant="outline" className="text-xs border-warning text-warning">
                          Processing OCR...
                        </Badge>
                      </div>
                    )}

                    {file.status === "completed" && (
                      <Badge variant="outline" className="text-xs border-success text-success">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Upload complete - OCR processed
                      </Badge>
                    )}

                    {file.status === "error" && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        {file.error || "Upload failed"}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Upload Button */}
                {file.status === "pending" && (
                  <Button onClick={uploadFile} className="w-full md:w-auto">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload File
                  </Button>
                )}

                {/* Replace File Button (after completion or error) */}
                {(file.status === "completed" || file.status === "error") && (
                  <Button
                    variant="outline"
                    className="w-full md:w-auto cursor-pointer"
                    onClick={() => {
                      // Reset the file state first, then trigger the file input
                      if (file?.preview) {
                        URL.revokeObjectURL(file.preview)
                      }
                      setFile(null)
                      // Small delay to allow state update before opening file dialog
                      setTimeout(() => {
                        document.getElementById("file-upload")?.click()
                      }, 100)
                    }}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Another File
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { Upload, File, X, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface UploadedFile {
  id: string
  file: File
  status: "uploading" | "processing" | "completed" | "error"
  progress: number
  error?: string
}

export function UploadZone() {
  const [isDragging, setIsDragging] = useState(false)
  const [files, setFiles] = useState<UploadedFile[]>([])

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

  const simulateUpload = (fileId: string) => {
    // Simulate uploading
    setTimeout(() => {
      setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "processing" as const, progress: 50 } : f)))

      // Simulate OCR processing
      setTimeout(() => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileId
              ? {
                  ...f,
                  status: "completed" as const,
                  progress: 100,
                }
              : f,
          ),
        )
      }, 1500)
    }, 1000)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (file) => file.type === "application/pdf" || file.type.startsWith("image/"),
    )

    const newFiles: UploadedFile[] = droppedFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: "uploading",
      progress: 0,
    }))

    setFiles((prev) => [...prev, ...newFiles])

    // Simulate upload for each file
    newFiles.forEach((file) => {
      simulateUpload(file.id)
    })
  }, [])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files
    if (!selectedFiles) return

    const validFiles = Array.from(selectedFiles).filter(
      (file) => file.type === "application/pdf" || file.type.startsWith("image/"),
    )

    const newFiles: UploadedFile[] = validFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: "uploading",
      progress: 0,
    }))

    setFiles((prev) => [...prev, ...newFiles])

    newFiles.forEach((file) => {
      simulateUpload(file.id)
    })
  }, [])

  const removeFile = useCallback((fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId))
  }, [])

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
          multiple
          accept=".pdf,image/*"
          onChange={handleFileInput}
          className="sr-only"
        />
        <label
          htmlFor="file-upload"
          className="flex min-h-[320px] cursor-pointer flex-col items-center justify-center p-8 text-center"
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
            {isDragging ? "Drop files here" : "Upload Documents"}
          </h3>
          <p className="mb-4 text-sm text-muted-foreground">Drag and drop files or click to browse</p>
          <p className="text-xs text-muted-foreground">Supports PDF and image files (JPG, PNG)</p>
          
            <span className="bg-blue-500 block text-white px-3 py-1 rounded mt-1">  Select Files</span>
        </label>
      </Card>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Uploaded Files</h3>
          {files.map((uploadedFile) => (
            <Card key={uploadedFile.id} className="p-4">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
                  <File className="h-5 w-5 text-accent-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{uploadedFile.file.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {(uploadedFile.file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeFile(uploadedFile.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Status */}
                  <div className="mt-3">
                    {uploadedFile.status === "uploading" && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Progress value={uploadedFile.progress} className="flex-1" />
                          <span className="text-xs text-muted-foreground">{uploadedFile.progress}%</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          Uploading...
                        </Badge>
                      </div>
                    )}

                    {uploadedFile.status === "processing" && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Progress value={uploadedFile.progress} className="flex-1 [&>div]:bg-warning" />
                          <span className="text-xs text-muted-foreground">{uploadedFile.progress}%</span>
                        </div>
                        <Badge variant="outline" className="text-xs border-warning text-warning">
                          Processing OCR...
                        </Badge>
                      </div>
                    )}

                    {uploadedFile.status === "completed" && (
                      <Badge variant="outline" className="text-xs border-success text-success">
                        <CheckCircle className="h-3 w-3" />
                        Upload complete - OCR processed
                      </Badge>
                    )}

                    {uploadedFile.status === "error" && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertCircle className="h-3 w-3" />
                        {uploadedFile.error || "Upload failed"}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field"
import { Calendar, FolderOpen, FileText, User, Download, Tag, Clock, FileType, Hash } from "lucide-react"

interface DocumentMetadata {
  title: string
  department: string
  documentType: string
  uploadDate: string
  uploadedBy: string
  fileSize: string
  fileType: string
  documentId: string
  tags?: string[]
  lastModified?: string
}

interface DocumentMetadataPanelProps {
  metadata: DocumentMetadata
  onDownload?: () => void
}

export function DocumentMetadataPanel({ metadata, onDownload }: DocumentMetadataPanelProps) {
  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-1">{metadata.title}</h3>
          <Badge variant="secondary" className="mt-2">
            {metadata.documentType}
          </Badge>
        </div>

        <Separator />

        {/* Metadata */}
        <FieldGroup>
          <Field>
            <FieldLabel className="flex items-center gap-2 text-muted-foreground font-normal">
              <FolderOpen className="h-4 w-4" />
              Department
            </FieldLabel>
            <p className="text-sm font-medium text-foreground">{metadata.department}</p>
          </Field>

          <Field>
            <FieldLabel className="flex items-center gap-2 text-muted-foreground font-normal">
              <Calendar className="h-4 w-4" />
              Upload Date
            </FieldLabel>
            <p className="text-sm font-medium text-foreground">{metadata.uploadDate}</p>
          </Field>

          <Field>
            <FieldLabel className="flex items-center gap-2 text-muted-foreground font-normal">
              <User className="h-4 w-4" />
              Uploaded By
            </FieldLabel>
            <p className="text-sm font-medium text-foreground">{metadata.uploadedBy}</p>
          </Field>

          {metadata.lastModified && (
            <Field>
              <FieldLabel className="flex items-center gap-2 text-muted-foreground font-normal">
                <Clock className="h-4 w-4" />
                Last Modified
              </FieldLabel>
              <p className="text-sm font-medium text-foreground">{metadata.lastModified}</p>
            </Field>
          )}
        </FieldGroup>

        <Separator />

        {/* File Details */}
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-4">File Details</h4>
          <FieldGroup>
            <Field>
              <FieldLabel className="flex items-center gap-2 text-muted-foreground font-normal">
                <FileType className="h-4 w-4" />
                File Type
              </FieldLabel>
              <p className="text-sm font-medium text-foreground">{metadata.fileType}</p>
            </Field>

            <Field>
              <FieldLabel className="flex items-center gap-2 text-muted-foreground font-normal">
                <FileText className="h-4 w-4" />
                File Size
              </FieldLabel>
              <p className="text-sm font-medium text-foreground">{metadata.fileSize}</p>
            </Field>

            <Field>
              <FieldLabel className="flex items-center gap-2 text-muted-foreground font-normal">
                <Hash className="h-4 w-4" />
                Document ID
              </FieldLabel>
              <p className="text-xs font-mono text-muted-foreground break-all">{metadata.documentId}</p>
            </Field>
          </FieldGroup>
        </div>

        {metadata.tags && metadata.tags.length > 0 && (
          <>
            <Separator />
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <h4 className="text-sm font-semibold text-foreground">Tags</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {metadata.tags.map((tag, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </>
        )}

        <Separator />

        {/* Actions */}
        <Button className="w-full" onClick={onDownload}>
          <Download className="h-4 w-4 mr-2" />
          Download Original
        </Button>
      </div>
    </Card>
  )
}

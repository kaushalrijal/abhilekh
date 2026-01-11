"use client"

import { Field, FieldGroup, FieldLabel, FieldDescription } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

interface MetadataFormProps {
  department: string
  documentType: string
  onDepartmentChange: (value: string) => void
  onDocumentTypeChange: (value: string) => void
}

export function MetadataForm({
  department,
  documentType,
  onDepartmentChange,
  onDocumentTypeChange,
}: MetadataFormProps) {
  return (
    <div className="space-y-6 rounded-lg border border-border bg-card p-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-1">Document Metadata</h3>
        <p className="text-sm text-muted-foreground">Optional information to help organize and find documents</p>
      </div>

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="department">Department</FieldLabel>
          <Input
            id="department"
            type="text"
            placeholder="e.g., HR, Finance, Legal"
            value={department}
            onChange={(e) => onDepartmentChange(e.target.value)}
          />
          <FieldDescription>Categorize document by department</FieldDescription>
        </Field>

        <Field>
          <FieldLabel htmlFor="doc-type">Document Type</FieldLabel>
          <Input
            id="doc-type"
            type="text"
            placeholder="e.g., Contract, Invoice, Report"
            value={documentType}
            onChange={(e) => onDocumentTypeChange(e.target.value)}
          />
          <FieldDescription>Specify the type of document</FieldDescription>
        </Field>
      </FieldGroup>
    </div>
  )
}

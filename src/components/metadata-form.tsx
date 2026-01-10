"use client"

import { Field, FieldGroup, FieldLabel, FieldDescription } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function MetadataForm() {
  return (
    <div className="space-y-6 rounded-lg border border-border bg-card p-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-1">Document Metadata</h3>
        <p className="text-sm text-muted-foreground">Optional information to help organize and find documents</p>
      </div>

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="department">Department</FieldLabel>
          <Select>
            <SelectTrigger id="department">
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="operations">Operations</SelectItem>
              <SelectItem value="finance">Finance</SelectItem>
              <SelectItem value="hr">Human Resources</SelectItem>
              <SelectItem value="legal">Legal</SelectItem>
              <SelectItem value="it">IT</SelectItem>
              <SelectItem value="sales">Sales & Marketing</SelectItem>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel htmlFor="doc-type">Document Type</FieldLabel>
          <Select>
            <SelectTrigger id="doc-type">
              <SelectValue placeholder="Select document type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="invoice">Invoice</SelectItem>
              <SelectItem value="contract">Contract</SelectItem>
              <SelectItem value="report">Report</SelectItem>
              <SelectItem value="policy">Policy</SelectItem>
              <SelectItem value="form">Form</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel htmlFor="doc-date">Document Date</FieldLabel>
          <Input id="doc-date" type="date" />
        </Field>

        <Field>
          <FieldLabel htmlFor="doc-title">Document Title (Optional)</FieldLabel>
          <Input id="doc-title" type="text" placeholder="Enter a custom title" />
        </Field>

        <Field>
          <FieldLabel htmlFor="tags">Tags (Optional)</FieldLabel>
          <Input id="tags" type="text" placeholder="e.g., urgent, confidential, archived" />
          <FieldDescription>Separate tags with commas</FieldDescription>
        </Field>
      </FieldGroup>
    </div>
  )
}

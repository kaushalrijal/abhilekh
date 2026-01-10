"use client"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Filter, X } from "lucide-react"
import { Card } from "@/components/ui/card"

interface SearchFiltersProps {
  onFilterChange?: () => void
}

export function SearchFilters({ onFilterChange }: SearchFiltersProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">Filters</h3>
        </div>
        <Button variant="ghost" size="sm" className="h-8 text-xs">
          <X className="h-3 w-3 mr-1" />
          Clear All
        </Button>
      </div>

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="filter-department">Department</FieldLabel>
          <Select>
            <SelectTrigger id="filter-department">
              <SelectValue placeholder="All departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All departments</SelectItem>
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
          <FieldLabel htmlFor="filter-doc-type">Document Type</FieldLabel>
          <Select>
            <SelectTrigger id="filter-doc-type">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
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
          <FieldLabel htmlFor="filter-date-from">Date From</FieldLabel>
          <Input id="filter-date-from" type="date" />
        </Field>

        <Field>
          <FieldLabel htmlFor="filter-date-to">Date To</FieldLabel>
          <Input id="filter-date-to" type="date" />
        </Field>

        <Button className="w-full" onClick={onFilterChange}>
          Apply Filters
        </Button>
      </FieldGroup>
    </Card>
  )
}

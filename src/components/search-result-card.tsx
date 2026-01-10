import { FileText, Calendar, FolderOpen, ExternalLink } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Item, ItemMedia, ItemContent, ItemDescription } from "@/components/ui/item"
import Link from "next/link"

interface SearchResultProps {
  id: string
  title: string
  snippet: string
  department: string
  documentType: string
  uploadDate: string
  confidence: number
  matchedTerms?: string[]
}

export function SearchResultCard({
  id,
  title,
  snippet,
  department,
  documentType,
  uploadDate,
  confidence,
  matchedTerms = [],
}: SearchResultProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <Item className="p-6">
        <ItemMedia>
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <FileText className="h-6 w-6 text-primary" />
          </div>
        </ItemMedia>
        <ItemContent>
          <div className="flex items-start justify-between gap-4 mb-2">
            <Link
              href={`/document/${id}`}
              className="text-lg font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
            >
              {title}
            </Link>
            <Badge
              variant="secondary"
              className={
                confidence >= 0.8
                  ? "bg-success/10 text-success hover:bg-success/20"
                  : confidence >= 0.6
                    ? "bg-warning/10 text-warning hover:bg-warning/20"
                    : "bg-muted text-muted-foreground"
              }
            >
              {Math.round(confidence * 100)}% match
            </Badge>
          </div>

          <ItemDescription className="leading-relaxed mb-4 line-clamp-2">{snippet}</ItemDescription>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-3">
            <div className="flex items-center gap-1.5">
              <FolderOpen className="h-3.5 w-3.5" />
              <span>{department}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              <span>{documentType}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>{uploadDate}</span>
            </div>
          </div>

          {matchedTerms.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {matchedTerms.map((term, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {term}
                </Badge>
              ))}
            </div>
          )}

          <Link
            href={`/document/${id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            View Document
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </ItemContent>
      </Item>
    </Card>
  )
}
